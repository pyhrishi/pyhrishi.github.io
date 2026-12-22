// The road. One fullscreen triangle and one fragment shader; scrolling moves the camera.
const VS = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;

const FS = `#version 300 es
precision highp float;precision highp sampler2DArray;
uniform vec2 R,SH;uniform float T,HZ,W,GY,GS,A,CAM,BEND,FL,STAR,RAIN,LAYER,GAN,CARZ,CARX,FIN,F,SPD,SMK,SPR,BRI;
uniform float L[5];uniform vec3 K0,K1,K2,AM,SC;uniform vec2 SP;uniform vec4 PT[3];uniform sampler2DArray N;
out vec4 o;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
float bx(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
vec3 sky(vec2 q){
 float v=max(q.y,0.);q.x+=BEND*7.;
 vec3 c=mix(K0,K1,smoothstep(0.,.16,v));c=mix(c,K2,smoothstep(.08,.62,v));
 vec2 sd=q-SP;float sr=length(sd);
 c+=SC*(exp(-sr*sr*46.)*.42+exp(-sr*5.)*.20)+SC*2.2*smoothstep(.040,.034,sr);
 float cl=fb(vec2(q.x*2.2+4.,v*9.+q.x*.6)),c2=fb(vec2(q.x*1.3-3.,v*5.+7.));
 c=mix(c,mix(K1,K0,.45)*.92+SC*.05,smoothstep(.45,.85,cl)*.5*smoothstep(.5,.02,v));
 c=mix(c,mix(K2,K1,.32)*.92,smoothstep(mix(.5,.25,RAIN),.9,c2)*mix(.55,.8,RAIN)*smoothstep(.02,.3,v));
 if(STAR>.01){vec2 g=q*vec2(58.,58.);vec2 id=floor(g);float k=h1(id);vec2 f=fract(g)-vec2(.3+.4*h1(id+7.),.3+.4*h1(id+3.));
  c+=STAR*step(.90,k)*smoothstep(.13,.0,length(f))*(.55+.45*sin(T*1.6+k*90.))*smoothstep(.05,.25,v)*vec3(.85,.9,1.);}
 float r1=.052+.062*fb(vec2(q.x*2.4+9.,1.))-.012,r2=.012+.05*fb(vec2(q.x*4.3+2.,5.));
 c=mix(c,mix(K1*.52,K0,.16),smoothstep(.003,-.003,v-r1));
 c=mix(c,K1*.20+vec3(.012,.016,.024),smoothstep(.003,-.003,v-r2));
 return c;}
vec3 lamps(vec2 q,float a,float b,float g){vec3 s=vec3(0);
 for(int i=0;i<5;i++){vec2 d=q-vec2((float(i)-2.)*GS,GY);s+=L[i]*exp(-(d.x*d.x)/(a*a)-(d.y*d.y)/(b*b))*g*vec3(1.,.075,.035);}
 return s;}
// floodlights stand beside the road, so they travel past you
float floodl(vec2 q,float w,float b){float s=0.;float m=mod(CAM,8.);
 for(int i=0;i<6;i++){float z=9.+float(i)*8.-m;float x=4.6/z*F,y=1.5/z*F;
  vec2 d=vec2(abs(q.x+BEND*z*.075*F)-x,q.y-y);float k=w*(.35+4./z);s+=exp(-d.x*d.x/(k*k)-d.y*d.y/(k*k*b*b))*(.3+3./z)*smoothstep(50.,34.,z);}
 return s*FL;}
// car ahead, from behind. y is up from the road, the car is about 1.1 wide
vec4 car(vec2 q){float z=CARZ;if(z<.7)return vec4(0);float s=F/z;vec2 c=(q-vec2((CARX-BEND*z*z*.075)*s,-s))/s;
 if(abs(c.x)>.72||c.y<-.05||c.y>.8)return vec4(0);
 float e=1.5/(R.y*s),ax=abs(c.x);vec3 k=vec3(0);float m=0.,d;
 #define PUT(D,C) d=D;{float g=smoothstep(e,-e,d);k=mix(k,C,g);m=max(m,g);}
 vec3 bl=vec3(.035,.13,.47),wh=vec3(.72,.75,.78),dk=vec3(.018,.02,.026);
 PUT(bx(vec2(ax-.385,c.y-.145),vec2(.062,.115))-.014,dk*1.3)
 PUT(bx(c-vec2(0.,.205),vec2(.40,.007)),dk*2.2) PUT(bx(c-vec2(0.,.125),vec2(.40,.007)),dk*2.2)
 PUT(bx(vec2(ax*(1.+max(0.,c.y-.2)*1.2),c.y-.29),vec2(.215,.13))-.03,bl*(.55+.9*smoothstep(.12,.42,c.y)))
 PUT(bx(vec2(ax,c.y-.46),vec2(.045+.05*smoothstep(.55,.38,c.y),.15))-.02,bl*1.15)
 PUT(length(c-vec2(0.,.60))-.050,bl*.8) PUT(length((c-vec2(0.,.605))*vec2(1.,1.3))-.026,dk)
 PUT(bx(c-vec2(0.,.085),vec2(.28,.045)),dk*1.6) PUT(max(abs(fract(c.x*14.)-.5)*.07-.010,bx(c-vec2(0.,.085),vec2(.26,.036))),dk*.4)
 float ty=bx(vec2(ax-.462,c.y-.168),vec2(.080,.142))-.024;float ro=abs(ax-.462)/.104;
 PUT(ty,mix(vec3(.070,.074,.084),dk,ro*ro)) PUT(max(ty+.006,abs(abs(ax-.462)-.078)-.006),vec3(.55,.42,.04))
 PUT(bx(c-vec2(0.,.335),vec2(.25,.012)),dk*2.)
 PUT(bx(c-vec2(0.,.505),vec2(.385,.020)),bl*1.35) PUT(bx(c-vec2(0.,.560),vec2(.385,.026)),wh) PUT(bx(vec2(ax-.150,c.y-.560),vec2(.018,.026)),bl)
 PUT(bx(vec2(ax-.397,c.y-.475),vec2(.011,.125)),bl*.9)
 PUT(bx(c-vec2(0.,.235),vec2(.036,.062)),dk)
 float on=step(.5,fract(T*2.4));PUT(bx(c-vec2(0.,.235),vec2(.024,.048)),mix(vec3(.12,.01,.01),vec3(1.8,.09,.05),on))
 float rl=0.;for(int i=0;i<5;i++)rl+=L[i];
 k*=(.30+.72*AM+FL*.10);k+=k*vec3(2.2,.1,.05)*rl*.10*GAN+vec3(.9,.03,.015)*on*exp(-dot(c-vec2(0.,.235),c-vec2(0.,.235))*30.)*.35*m;
 return vec4(k,m);}
float spray(vec2 q){float z=CARZ;if(SPR<.02||z<.7)return 0.;float s=F/z;vec2 c=(q-vec2((CARX-BEND*z*z*.075)*s,-s))/s;
 float wd=.55+c.y*.62,env=smoothstep(wd+.35,wd*.35,abs(c.x))*smoothstep(-.12,.16,c.y)*smoothstep(3.1,.25,c.y);if(env<.01)return 0.;
 return env*(.25+1.1*fb(vec2(c.x*2.6,c.y*1.7-T*5.5)))*SPR;}
void main(){
 vec2 p=(gl_FragCoord.xy-vec2(R.x*.5,R.y*HZ))/R.y+SH;vec3 c;
 if(p.y>0.){
  c=sky(p);c+=vec3(1.,.9,.74)*floodl(p,.012,1.)*1.1+vec3(.9,.72,.5)*floodl(p,.055,1.)*.16;
  if(GAN>0.){
   float yy=p.y-GY,hs=0.;float beam=smoothstep(.0016,0.,abs(yy-GS*.60)-GS*.075);
   c=mix(c,vec3(.055,.065,.085),beam);
   for(int i=0;i<5;i++){vec2 d=vec2(p.x-(float(i)-2.)*GS,yy);
    float sd=bx(d-vec2(0,GS*.05),vec2(GS*.385,GS*.50))-GS*.05;
    float hm=smoothstep(.0016,0.,sd);hs=max(hs,hm);c=mix(c,vec3(.05,.058,.075)+vec3(.05,.004,.002)*L[i],hm);
    float r=length(d)/(GS*.31);vec2 g=fract(d/(GS*.31)*5.5)-.5;float led=smoothstep(.46,.2,length(g));
    vec3 lit=mix(vec3(.62,.02,.01),vec3(1.,.20,.11),led)+vec3(.55,.32,.25)*exp(-r*r*2.6)*led;
    c=mix(c,mix(vec3(.10,.035,.04)+led*vec3(.05,.01,.01),lit,L[i]),smoothstep(1.03,.97,r));}
   c+=(lamps(p,GS*.62,GS*.62,.20)*(1.-.75*hs)+lamps(p,GS*1.7,GS*1.5,.042)*(1.-.8*hs))*(1.-.7*beam);
  }
 }else{
  float t=1./max(-p.y,.0015);vec2 G=vec2(p.x*t,F*t);float z0=G.y;
  G.x+=BEND*G.y*G.y*.075;G.y+=CAM;
  float wy=G.y;G.y=mod(G.y+512.,256.);float px=t*t/R.y,near=exp(-px*9.)*(1.-.85*SPD);
  float grain=(mix(vn(G*vec2(300.,190.)),h1(gl_FragCoord.xy),.45)-.5)*near;
  float agg=fb(G*vec2(9.,6.))-.5;if(SPD>.02)agg=mix(agg,(fb(vec2(G.x*30.,G.y*.22))-.5)*1.5,SPD*.9);
  float tone=.5+.34*agg*smoothstep(.0,.35,-p.y)+.36*grain;
  vec3 al=mix(vec3(.050,.058,.071),vec3(.158,.172,.192),clamp(tone,0.,1.));
  float rub=smoothstep(.26,.05,abs(abs(G.x+.05*sin(G.y*.35))-.62));al*=1.-.42*rub;
  float ed=abs(G.x)-W,aa=t*1.6/R.y;
  float ln=smoothstep(aa,-aa,abs(ed+.10)-.045);
  float worn=mix(smoothstep(.22,.55,fb(G*vec2(7.,4.))+.18),.85,SPD);
  float fz=smoothstep(62.,24.,F*t);al=mix(al,vec3(.80,.82,.82),ln*worn*fz);
  float kb=smoothstep(-aa,aa,ed)*smoothstep(aa,-aa,ed-.42);
  float kd=exp(-px*.6)*(1.-.62*SPD);float st=smoothstep(-.06-SPD,.06+SPD,sin(G.y*2.6))*kd+.5*(1.-kd);
  al=mix(al,mix(vec3(.03,.13,.46),vec3(.46,.02,.09),st),kb*fz);
  float gr=smoothstep(-aa,aa,ed-.42);
  vec3 gc=mix(vec3(.060,.088,.068),vec3(.105,.135,.095),fb(G*vec2(3.,2.2))*exp(-px*2.));gc*=.8+AM.g*.75;gc=mix(gc,K1*.20+.012,smoothstep(.10,.0,-p.y));al=mix(al,gc,gr);
  // names, painted on the road
  float vv=wy>.05?(.95/wy-.078)/(A-.078):-1.;vec2 uv=vec2(.5+G.x/(2.*W*.86),vv);float ink=0.;
  if(uv.x>0.&&uv.x<1.&&vv>0.&&vv<1.&&LAYER>=0.)ink=texture(N,vec3(uv,LAYER)).r;
  // finish line
  if(FIN>.5){float zf=wy-1.1;if(zf>0.&&zf<1.5&&ed<0.){float ck=step(.5,fract(G.x*1.25))==step(.5,fract(zf*1.3333))?1.:0.;al=mix(al,mix(vec3(.03),vec3(.86),ck),.95);}}
  float wear=smoothstep(.20,.46,fb(G*vec2(11.,8.)+3.)+.12)*(1.-.16*step(.35,grain*2.));
  al=mix(al,vec3(.86,.88,.88),ink*wear);
  float wet=smoothstep(mix(.40,.22,RAIN),mix(.62,.48,RAIN),fb(G*vec2(.95,.42)+vec2(3.7,1.2)));
  wet=max(wet,.55*rub*smoothstep(.35,.6,fb(G*vec2(.7,.3)+9.)));
  {vec2 e=(vec2(G.x,wy)-vec2(.12,4.75))/vec2(1.35,.95);wet=max(wet,smoothstep(1.15,.35,length(e)+.55*(fb(G*vec2(1.7,1.1))-.5)));}
  wet*=1.-gr;
  vec2 nr=vec2(vn(G*vec2(26.,17.))-.5,vn(G*vec2(26.,17.)+31.)-.5)*.10*near;
  vec2 rp=vec2(0);
  for(int j=0;j<2;j++){float fj=float(j);vec2 g=G*(2.6+fj*1.7)+fj*5.;vec2 id=floor(g);float k=h1(id),ph=fract(T*(.55+RAIN*.6)+k*7.);vec2 ce=.5+.22*vec2(h1(id+3.)-.5,h1(id+9.)-.5);
   vec2 d=fract(g)-ce;float r=length(d);float w=sin((r-ph*.30)*70.)*smoothstep(.055,0.,abs(r-ph*.30))*(1.-ph)*step(mix(.45+fj,.05,RAIN),k);
   rp+=d/(r+.001)*w*.055*exp(-px*7.);}
  for(int j=0;j<3;j++){float ag=PT[j].z;if(ag<2.6){vec2 d=(vec2(G.x,wy)-PT[j].xy)*vec2(1.,.8);float r=length(d),f=ag*.75;
   float w=sin((r-f)*34.)*smoothstep(.34,0.,abs(r-f))*exp(-ag*1.5)*PT[j].w;rp+=d/(r+.001)*w*.13;wet=max(wet,smoothstep(.5,.0,abs(r-f))*exp(-ag*1.1)*.85*(1.-gr));}}
  vec2 n=mix(nr,nr*.10+rp+.006*vec2(vn(G*3.+T*.3)-.5,vn(G*3.-T*.25)-.5),wet);
  vec3 D=normalize(vec3(p,F));vec3 r=reflect(D,normalize(vec3(n.x,1.,n.y)));
  vec2 q=r.xy/max(r.z,.05);
  float cs=clamp(-D.y,0.,1.),fr=.035+.965*pow(1.-cs,5.);
  float rf=mix(.16*fr+.012,.92*fr+.10,wet)*(1.-.93*gr);
  vec2 ql=q;ql.y=q.y+.02;
  vec3 S=mix(mix(K1,K0,.25)*.8*(1.-.35*smoothstep(.0,.5,q.y)),sky(q),wet);
  vec3 lt=vec3(0);float redw=0.;
  if(GAN>0.){lt=mix(lamps(ql,GS*.9,GS*4.,.42),lamps(ql,GS*.30,GS*.42,3.4)+lamps(ql,GS*.5,GS*2.6,.42),wet)*GAN;for(int i=0;i<5;i++)redw+=L[i]*GAN;}
  lt+=vec3(1.,.88,.7)*mix(floodl(q,.05,5.)*.35,floodl(q,.016,3.)*.9,wet);
  c=al*(AM*(1.-.5*wet*(1.-ink*.55))+vec3(1.,.10,.05)*redw*.05*exp(-abs(G.x)*.35)+vec3(1.,.9,.75)*FL*.05)+S*rf+lt*(rf*2.0+.05*(1.-gr*.7));
  c=mix(c,K1*.22+vec3(.012,.016,.024),smoothstep(.03,.0,-p.y)*.8*(1.-smoothstep(W+.6,W-.2,abs(G.x))));
  // reflection of the car ahead
  if(CARZ>.7){float s=F/CARZ;if(-p.y>s){vec2 m=vec2(p.x+n.x*.8,-2.*s-p.y);vec4 k=car(m);c=mix(c,k.rgb,k.a*(.16+.5*wet));}
   vec2 sd=(p-vec2((CARX-BEND*CARZ*CARZ*.075)*s,-s))/s;c*=1.-.62*exp(-pow(abs(sd.x)/.56,4.)-pow(abs(sd.y)/.11,2.));}
 }
 // roadside distance boards
 for(int i=0;i<3;i++){float z=2.+float(i)*5.5-CAM;if(z>.45&&LAYER>0.){float s=F/z;vec2 d=(p-vec2(0.,-s))/s;d.x-=W+.95-BEND*z*z*.075;d.y-=.92;
  float e=1.6/(R.y*s);float b=bx(d,vec2(.40,.30));float po=bx(d-vec2(0.,-.62),vec2(.035,.32));
  vec3 f=vec3(.82,.84,.84);float ba=1.;for(int j=0;j<=i;j++)ba=min(ba,bx(vec2(d.x-(float(j)-float(i)*.5)*.21-d.y*.22,d.y),vec2(.055,.20)));
  f=mix(f,vec3(.03,.05,.12),smoothstep(e,-e,ba));
  vec3 li=(AM*.85+FL*.22);c=mix(c,vec3(.05)*li,smoothstep(e,-e,po));c=mix(c,f*li,smoothstep(e,-e,b));}}
 // bridges across the track, only once you are moving
 if(BRI>.5){float bz=56.-mod(CAM+24.,56.);if(bz>.5){float s=F/bz;vec2 d=(p-vec2(-BEND*bz*bz*.075*s,-s))/s;float e=1.6/(R.y*s);float b=bx(d-vec2(0.,3.25),vec2(W+1.6,.30));b=min(b,bx(vec2(abs(d.x)-W-1.35,d.y-1.6),vec2(.16,1.7)));
  vec3 f=K1*.10+vec3(.010,.012,.016)+vec3(1.,.86,.62)*step(abs(d.y-3.02),.045)*step(.35,fract(d.x*1.5))*(.5+FL*.55);c=mix(c,f,smoothstep(e,-e,b));}}
 {vec4 k=car(p);c=mix(c,k.rgb,k.a);float sp=spray(p);if(sp>0.)c=mix(c,K1*.72+vec3(.05)+vec3(.8,.05,.03)*.10*step(.5,fract(T*2.4)),clamp(sp,0.,.86));}
 if(SMK>.01){float g=smoothstep(.0,-.46,p.y)*smoothstep(.02,.32,abs(p.x));float f=fb(vec2(abs(p.x)*4.+T*.35,p.y*4.-T*2.4+p.x*.6));c=mix(c,K1*.8+vec3(.10),clamp(g*smoothstep(.22,.82,f)*SMK*1.05,0.,.72));}
 if(RAIN>.01){for(int j=0;j<2;j++){float fj=float(j);vec2 u=p*vec2(34.+fj*22.,2.1+fj)+vec2(p.y*2.2,T*(5.2+fj*1.8));vec2 id=floor(u);float k=h1(id);
   float s=smoothstep(.10,.0,abs(fract(u.x)-.5))*smoothstep(.0,.25,fract(u.y))*smoothstep(1.,.55,fract(u.y))*step(.58,k);c+=s*RAIN*(K1*.32+.03)*(.6-.2*fj);}}
 float vg=smoothstep(1.25,.25,length((gl_FragCoord.xy/R-.5)*vec2(1.05,1.)));
 c*=mix(.72,1.,vg);c=1.-exp(-c*1.55);c=pow(c,vec3(.94));c+=(h1(gl_FragCoord.xy+fract(T))-.5)*.012;
 o=vec4(c,1);
}`;

/* Light through the day, as [horizon, middle, zenith, ambient, sun colour, floodlights, stars, rain] */
const HOURS = [
  [0, [.15, .18, .27], [.065, .085, .155], [.018, .026, .058], [.19, .23, .36], [0, 0, 0], 2.1, 1, 0],
  [4.6, [.22, .22, .32], [.09, .11, .20], [.025, .04, .09], [.24, .27, .40], [0, 0, 0], 1.9, .8, 0],
  [5.8, [.92, .55, .42], [.50, .46, .60], [.16, .22, .38], [.58, .58, .72], [.7, .30, .12], 1.1, .15, 0],
  [6.8, [1.12, .74, .48], [.74, .66, .72], [.32, .42, .60], [.92, .82, .82], [1.1, .66, .32], .5, 0, 0],
  [9.5, [.92, .93, .95], [.56, .70, .90], [.22, .42, .74], [1.12, 1.14, 1.18], [1, .92, .78], .12, 0, 0],
  [14, [.90, .93, .97], [.52, .68, .92], [.19, .40, .75], [1.18, 1.2, 1.22], [1, .95, .82], .10, 0, 0],
  [16.8, [1.18, .82, .46], [.88, .70, .56], [.36, .46, .64], [1.08, .90, .74], [1.2, .72, .30], .35, 0, 0],
  [18.2, [.80, .60, .47], [.47, .54, .66], [.17, .235, .345], [.62, .70, .84], [0, 0, 0], 1, 0, 0],
  [19.4, [.34, .33, .42], [.17, .21, .33], [.05, .075, .15], [.34, .40, .56], [0, 0, 0], 1.8, .5, 0],
  [20.6, [.17, .20, .30], [.075, .095, .17], [.02, .03, .065], [.21, .25, .38], [0, 0, 0], 2.1, 1, 0],
  [24, [.15, .18, .27], [.065, .085, .155], [.018, .026, .058], [.19, .23, .36], [0, 0, 0], 2.1, 1, 0],
];
const STORM = [0, [.46, .51, .56], [.30, .34, .39], [.17, .20, .24], [.50, .55, .62], [0, 0, 0], 1.3, 0, 1];
const lerp = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : a + (b - a) * t);

export function lightAt(h) {
  if (h === 'storm') return STORM.slice(1).concat([[0, -1]]);
  h = ((h % 24) + 24) % 24;
  let i = 0; while (HOURS[i + 1][0] < h) i++;
  const a = HOURS[i], b = HOURS[i + 1], t = (h - a[0]) / (b[0] - a[0]);
  const l = a.slice(1).map((v, k) => lerp(v, b[k + 1], t));
  const day = (h - 5.7) / (18.1 - 5.7); // 0 sunrise, 1 sunset
  l.push([-.52 + day * 1.04, day > -.08 && day < 1.08 ? Math.sin(Math.PI * day) * .62 - .02 : -1]);
  return l;
}

export function paintNames(names, k) {
  const c = document.createElement('canvas'), w = Math.round(2048 * k), h = Math.round(1024 * k);
  c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  return { w, h, at(i) {
    x.setTransform(k, 0, 0, k, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, 2048, 1024); x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; x.textAlign = 'left';
    const line = (txt, stretch, top, hh, wd) => {
      x.font = `900 ${stretch} 300px Anybody, sans-serif`;
      const m = x.measureText(txt); x.save(); x.translate(1024 - wd / 2, top + hh); x.scale(wd / m.width, hh / 208); x.fillText(txt, 0, 0); x.restore();
    };
    const [a, b] = names[i], s = (t) => (t.length > 8 ? 'condensed' : t.length > 5 ? 'expanded' : 'ultra-expanded');
    line(a, i ? 'semi-expanded' : 'condensed', 24, 300, i ? Math.min(1990, a.length * 260) : 1990);
    line(b, s(b), 424, 560, 1990);
    return c;
  } };
}

const ATTRS = { antialias: false, alpha: false, powerPreference: 'low-power' };
// 'gpu', 'soft' (WebGL drawn by the CPU) or null. Asked of a throwaway canvas so the real one can be set up to suit.
export function probe() {
  const gl = document.createElement('canvas').getContext('webgl2', ATTRS);
  if (!gl) return null;
  const info = gl.getExtension('WEBGL_debug_renderer_info'), soft = /swiftshader|llvmpipe|software|basic render/i.test(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '');
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return soft ? 'soft' : 'gpu';
}
const rest = (ms = 0) => new Promise((r) => setTimeout(r, ms));

export async function createTrack(view, names, opts) {
  // Without a GPU, Chrome can crop a WebGL canvas that something solid overlaps, so draw off screen and copy.
  const canvas = opts.soft ? document.createElement('canvas') : view, flat = opts.soft && view.getContext('2d');
  let still = opts.still || opts.soft;
  const gl = canvas.getContext('webgl2', { ...ATTRS, preserveDrawingBuffer: still });
  if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const pr = gl.createProgram(), fs = sh(gl.FRAGMENT_SHADER, FS);
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, fs); gl.linkProgram(pr);
  // Compiling can take a while on phones. Let the page breathe instead of waiting for it.
  const pc = gl.getExtension('KHR_parallel_shader_compile');
  if (pc) while (!gl.getProgramParameter(pr, pc.COMPLETION_STATUS_KHR)) await rest(16);
  await rest();
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn(gl.getShaderInfoLog(fs)); return null; }
  gl.useProgram(pr); gl.bindVertexArray(gl.createVertexArray());
  const U = {}; for (const n of ['R', 'T', 'HZ', 'W', 'GY', 'GS', 'A', 'CAM', 'BEND', 'FL', 'STAR', 'RAIN', 'LAYER', 'GAN', 'CARZ', 'CARX', 'FIN', 'F', 'SPD', 'SMK', 'SPR', 'BRI', 'SH', 'L', 'K0', 'K1', 'K2', 'AM', 'SC', 'SP', 'PT']) U[n] = gl.getUniformLocation(pr, n);
  const k = Math.min(1, Math.max(.5, innerWidth * Math.min(devicePixelRatio || 1, 2) / 1600)), art = paintNames(names, k);
  const levels = Math.floor(Math.log2(art.w)) + 1;
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture());
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, levels, gl.R8, art.w, art.h, names.length);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const af = gl.getExtension('EXT_texture_filter_anisotropic');
  if (af) gl.texParameterf(gl.TEXTURE_2D_ARRAY, af.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(af.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  const put = (i) => gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, art.w, art.h, 1, gl.RED, gl.UNSIGNED_BYTE, art.at(i));
  put(0); gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  // The other names can wait until the first one is on screen.
  (async () => { for (let i = 1; i < names.length; i++) { await rest(opts.soft ? 0 : 120); put(i); } gl.generateMipmap(gl.TEXTURE_2D_ARRAY); once(); })();

  const lamps = new Float32Array(5), showL = new Float32Array(5), pts = new Float32Array(12).fill(9);
  const drops = []; let scale = 1, slow = 0, raf = 0, on = false, last = 0, queued = 0; const t0 = performance.now();
  function size() {
    const d = (still ? (opts.still || window.__poster ? Math.min(devicePixelRatio || 1, 2) : .5) : Math.min(devicePixelRatio || 1, 2)) * scale;
    const cw = view.clientWidth, ch = view.clientHeight, cap = Math.sqrt(Math.min(1, 1350000 / (cw * ch * d * d)));
    const w = Math.max(2, Math.round(cw * d * cap)), h = Math.max(2, Math.round(ch * d * cap));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; if (flat) { view.width = w; view.height = h; } gl.viewport(0, 0, w, h); }
  }
  function draw(now) {
    const s = opts.scene(canvas.width / canvas.height, now); if (!s) return;
    for (let i = 0; i < 5; i++) showL[i] = still || !on ? lamps[i] : (lamps[i] ? Math.min(1, showL[i] + .34) : 0);
    const zl = 9, g = zl - s.cam, gs = g > .35 ? zl / g : 0;
    const [k0, k1, k2, am, sc, fl, star, rain, sun] = s.light;
    gl.uniform2f(U.R, canvas.width, canvas.height); gl.uniform1f(U.T, still ? 1.7 : (now - t0) / 1000);
    gl.uniform1f(U.HZ, s.horizon); gl.uniform1f(U.W, s.half); gl.uniform1f(U.A, s.nameEnd);
    gl.uniform1f(U.GY, s.lampY * (gs || 1)); gl.uniform1f(U.GS, s.gap * (gs || 1)); gl.uniform1f(U.GAN, s.layer === 0 && gs ? 1 : 0);
    gl.uniform1f(U.CAM, s.cam); gl.uniform1f(U.BEND, s.bend); gl.uniform1f(U.LAYER, s.layer); gl.uniform1f(U.CARZ, s.car || 0); gl.uniform1f(U.CARX, s.carX || 0); gl.uniform1f(U.F, s.fov || .95); gl.uniform1f(U.SPD, s.speed || 0); gl.uniform1f(U.SMK, s.smoke || 0); gl.uniform1f(U.SPR, s.spray || 0); gl.uniform1f(U.BRI, s.bridge ? 1 : 0); gl.uniform2f(U.SH, s.shakeX || 0, s.shakeY || 0); gl.uniform1f(U.FIN, s.finish ? 1 : 0);
    gl.uniform1f(U.FL, fl); gl.uniform1f(U.STAR, star); gl.uniform1f(U.RAIN, rain);
    gl.uniform3fv(U.K0, k0); gl.uniform3fv(U.K1, k1); gl.uniform3fv(U.K2, k2); gl.uniform3fv(U.AM, am); gl.uniform3fv(U.SC, sc); gl.uniform2fv(U.SP, sun);
    gl.uniform1fv(U.L, showL);
    for (let i = 0; i < 3; i++) { const d = drops[i]; pts[i * 4] = d ? d.x : 0; pts[i * 4 + 1] = d ? d.z : 0; pts[i * 4 + 2] = d ? (now - d.t) / 1000 : 9; pts[i * 4 + 3] = 1; }
    gl.uniform4fv(U.PT, pts);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (flat) flat.drawImage(canvas, 0, 0);
  }
  function once() { if (!on && !queued) queued = requestAnimationFrame((t) => { queued = 0; draw(t); }); }
  function loop(now) {
    raf = 0; if (!on) return;
    const dt = now - last; last = now;
    // If the phone can't keep up, render fewer pixels before dropping frames.
    if (dt > 34 && dt < 400) { if (++slow > 14) { slow = 0; if (scale > .45) { scale *= .8; size(); } } } else if (slow) slow -= .5;
    draw(now); raf = requestAnimationFrame(loop);
  }
  size(); once();
  return {
    get still() { return still; },
    set(i, v) { lamps[i] = v; once(); }, all(v) { lamps.fill(v); if (!v) showL.fill(0); once(); },
    // a tap on the road: find where the finger meets the ground
    drop(cx, cy) { const s = opts.scene(canvas.width / canvas.height, performance.now()), H = view.clientHeight, px = (cx - view.clientWidth / 2) / H, py = (1 - cy / H) - s.horizon; if (py > -.02) return; const t = -1 / py; drops.unshift({ x: px * t, z: (s.fov || .95) * t + s.cam, t: performance.now() }); drops.length = Math.min(3, drops.length); once(); },
    resize() { size(); once(); }, poke: once,
    run(v) { if (still || v === on) return; on = v; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } },
  };
}
