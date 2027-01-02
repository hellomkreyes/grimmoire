// ---------- the pages, as text, then as bits ----------
const BOOK = (
  scr
    .map((s) => s.innerHTML.replace(/<svg.*?<\/svg>|<[^>]+>/g, " "))
    .join(" ")
    .replace(/&gt;|&lt;|&nbsp;/g, " ")
    .replace(/&amp;/g, "&") +
  " Grimoire: a book you can put spiritual info in that everyone can use. Discernment: a lot of us really need it. Is that moth really Lola or is it just a moth? The mundane: the everyday stuff. The more you get familiar with the mundane, the easier it is to spot anything out of the ordinary. Contact carries power. The documents have to be 75. Not you. The abbot told people not to panic and to pray instead. It acts like ketchup: solid at rest, runny when you shake it. Neither side gets to say science proved it. A life story compressed into beads. The gods often stayed. Stones moved more often than sites did. Clairvoyance, clear seeing. Clairaudience, clear hearing. Clairsentience, clear feeling. Claircognizance, clear knowing. A felt experience can be real; a historical claim still needs evidence. Trust your gut feelings and listen to what your inner knowing tells you. Practice context mapping. Proximity is power. How close can you get to the file? "
)
  .replace(/[\u2018\u2019]/g, "'")
  .replace(/[\u201c\u201d]/g, '"')
  .replace(/\u2011/g, "-")
  .normalize("NFD")
  .replace(/[^\x20-\x7e]+/g, " ")
  .replace(/ +/g, " ");

const VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}",
  HD = `precision highp float;uniform vec2 W;uniform float D,T,sp,c,flip,seed;uniform vec3 P;uniform vec2 O;uniform sampler2D gx,tx,ma,mb;
float h1(vec2 v){v=fract(v*vec2(.1031,.1030));v+=dot(v,v.yx+33.33);return fract((v.x+v.y)*v.x);}
float gly(float code,vec2 f){float i=code-32.;vec2 g=vec2(mod(i,16.),floor(i/16.));return texture2D(gx,(g+clamp(f,.02,.98))/vec2(16.,6.)).r;}
float chr(float i){i=mod(i,4096.);return floor(texture2D(tx,(vec2(mod(i,64.),floor(i/64.))+.5)/64.).r*255.+.5);}
// every run of eight digits is one real letter of the book
float bit(vec2 cell,float cols){float s=floor(cell.x/8.),b=7.-mod(cell.x,8.);float code=chr(cell.y*floor(cols/8.+1.)+s+512.);return mod(floor(code/exp2(b)+.001),2.);}
vec2 P2(){return vec2(gl_FragCoord.x,W.y*D-gl_FragCoord.y)/D;}
float hexd(vec2 p){p=abs(p);return max(p.x*.866+p.y*.5,p.y);}
vec3 tone(vec3 q){return mix(q,q.grb*vec3(.55,1.15,.6),flip);}
`,
  FS = {
    rain:
      HD +
      `uniform float show;
void main(){vec2 p=P2();vec3 col=vec3(.040,.018,.085);bool big=W.x>820.;vec2 cs=big?vec2(12.,19.):vec2(10.,16.);
 vec2 mid=big?vec2(W.x*.5,W.y*.46):vec2(W.x*.5,W.y*.36);
 // planes of digits you fall through as you scroll
 for(int k=0;k<4;k++){float d=fract(float(k)/4.+sp*.33+T*.006),sc=mix(.45,3.4,d*d);vec2 q=(p-mid)/sc+mid+float(k)*vec2(917.,1301.);vec2 cell=floor(q/cs),f=fract(q/cs);
  float cr=h1(vec2(cell.x,float(k)+3.)),tr=fract(cr*7.+T*(.05+.06*cr)-cell.y/(34.+30.*cr));float on=step(.36,cr)*pow(tr,3.6);
  float b=bit(cell,240.),v=gly(48.+b,f)*on*sin(3.1416*d);vec3 hue=mix(vec3(.45,.20,1.),vec3(.86,.55,1.),pow(tr,18.));if(h1(cell.xx+9.)>.93)hue=vec3(1.,.38,.76);col+=hue*v*(.6+1.1*d);}
 // the still plane: a picture made of the same digits
 cs=big?vec2(9.,14.):vec2(7.5,12.);vec2 cell=floor(p/cs),f=fract(p/cs);float cols=ceil(W.x/cs.x);vec2 cc=(cell+.5)*cs;vec4 box=big?vec4(P.z,W.y*.52,W.y*.84,0.):vec4(W.x*.5,W.y*.36,W.x*.98,0.);
 vec2 mu=(cc-box.xy)/box.z+.5;float m=0.;if(mu.x>0.&&mu.x<1.&&mu.y>0.&&mu.y<1.)m=texture2D(ma,mu).r;m*=show;
 float tw=.72+.28*sin(T*1.3+h1(cell)*6.283);float cr=h1(vec2(cell.x,77.)),tr=fract(cr*5.+T*(.07+.05*cr)-cell.y/40.);
 float b=bit(cell,cols);float base=.10+.16*pow(tr,6.);float g=gly(48.+b,f);col+=mix(vec3(.42,.2,.95),vec3(.92,.74,1.),m)*g*(base+m*(1.05*tw+.9*pow(tr,7.)));col+=m*mix(vec3(.10,.03,.24),vec3(.34,.12,.62),pow(tr,5.))*(.75+.5*tw);
 // a few digits catch the light, like glitter
 float gl=h1(cell+41.);if(gl>.985){float a=pow(max(0.,sin(T*.9+sp*7.+gl*900.)),14.);vec2 e=abs(p-cc)/13.;col+=vec3(1.,.85,1.)*a*(max(0.,1.-e.x)*smoothstep(.16,0.,e.y)+max(0.,1.-e.y)*smoothstep(.16,0.,e.x))*(.5+m);}
 // hex lens: the digits under your finger turn back into words
 float R=big?120.:96.,hd=hexd(cc-P.xy);float inl=smoothstep(R,R-34.,hd+22.*(h1(cell+floor(T*3.))-.5));
 if(P.x>-900.&&inl>0.){vec2 lc=vec2(cs.x,cs.y*1.25),ce=floor(p/lc),ff=fract(p/lc);float w=gly(chr(ce.y*ceil(W.x/lc.x)+ce.x),ff);col=mix(col,vec3(.10,.03,.22)+vec3(1.,.82,.96)*w,inl);}
 float edge=smoothstep(3.,0.,abs(hexd(p-P.xy)-R));if(P.x>-900.)col+=vec3(1.,.4,.78)*edge*.55;
 gl_FragColor=vec4(tone(col),1.);}`,
    hex:
      HD +
      `
void main(){if(c<.002){gl_FragColor=vec4(0.);return;}
 vec2 p=P2();float S=clamp(W.x*.055,30.,64.);
 // hexagon grid
 vec2 r=vec2(1.,1.7320508),h=r*.5,q=p/(S*1.1547);vec2 a=mod(q,r)-h,b=mod(q-h,r)-h;vec2 gv=dot(a,a)<dot(b,b)?a:b,id=q-gv;
 vec2 gq=abs(gv);float ed=.5-max(dot(gq,normalize(r)),gq.x);
 vec2 cp=id*S*1.1547;float th=distance(cp,W*O)/length(W)*.95+.42*h1(floor(id*2.+.5)+seed);
 float k=c*1.75-th;float on=smoothstep(0.,.22,k);if(on<=0.){gl_FragColor=vec4(0.);return;}
 float grow=smoothstep((1.-on)*.5,(1.-on)*.5+.03,ed);
 // inside: old-TV tearing, digits, scan lines
 float hh=h1(floor(id*2.+.5)+5.);float tear=(h1(vec2(floor(p.y/7.),floor(T*5.)))-.5)*26.*(1.-on*.4);
 vec2 cs=vec2(17.,27.);vec2 u=(p+vec2(tear,0.))/cs;float cols=200.;float g0=gly(48.+bit(floor(u),cols),fract(u));vec2 u2=u+vec2(.22,0.),u3=u-vec2(.22,0.);
 float g1=gly(48.+bit(floor(u2),cols),fract(u2)),g2=gly(48.+bit(floor(u3),cols),fract(u3));
 vec3 v=mix(vec3(.12,.03,.30),vec3(.42,.06,.50),hh*hh);v+=vec3(g1,g0*.62,g2)*vec3(.75,.55,.9)*(.35+.4*hh);
 v*=.86+.14*sin(p.y*2.1);v+=vec3(1.,.45,.85)*smoothstep(.055,.0,ed)*(1.15-.75*on)+vec3(.5,.2,.9)*smoothstep(.04,.0,ed)*.35;
 gl_FragColor=vec4(tone(v),1.)*grow;}`,
  };

FS.rain = FS.rain;
const R3 =
  "uniform vec3 E,ax,ay,az;uniform float foc;vec3 ray(){vec2 p=P2();return normalize(az+ax*(p.x-.5*W.x)/foc+ay*(.5*W.y-p.y)/foc);}\n";
FS.room =
  HD +
  R3 +
  `uniform float rv,lit,fla,hov,gho,zap;uniform sampler2D at,ci,sl,tm;
const float PI=3.14159265,FL=-.55,YT=.72,TU=6.2831853;
float cyl(vec3 d,float r){float A=max(dot(d.xz,d.xz),1e-5),B=dot(E.xz,d.xz),C=dot(E.xz,E.xz)-r*r;return(-B+sqrt(max(0.,B*B-A*C)))/A;}
void hx(vec2 q,out vec2 gv,out vec2 id,out float ed){vec2 r=vec2(1.,1.7320508),h=r*.5;vec2 a=mod(q,r)-h,b=mod(q-h,r)-h;gv=dot(a,a)<dot(b,b)?a:b;id=q-gv;vec2 g=abs(gv);ed=.5-max(dot(g,vec2(.5,.8660254)),g.x);}
// a sparkle: a four-pointed twinkle, somewhere new in its cell each time it is born. pink, gold, lilac or white
vec3 spk(vec2 q,float rare,float sd){vec2 c=floor(q),f=fract(q)-.5;float a=h1(c+sd),ti=T*(.75+.5*a)+a*9.,k=mod(floor(ti),97.),b=h1(c*1.7+vec2(k*3.1,sd));if(b<rare)return vec3(0.);
 f-=(vec2(h1(c+k+.3),h1(c.yx+k+9.7))-.5)*.5;float s=sin(fract(ti)*PI)*(.09+.15*h1(c+k*2.+sd))+.002;vec2 g=abs(f)/s;float e=1.-pow(g.x+.0001,.6)-pow(g.y+.0001,.6),h=h1(c+k*5.);
 vec3 hue=h<.4?vec3(1.,.26,.68):h<.65?vec3(1.,.66,.16):h<.85?vec3(.52,.32,1.):vec3(.9,.8,1.);return mix(hue,vec3(1.),smoothstep(.25,.7,e))*smoothstep(0.,.16,e)*.95+hue*exp(-dot(g,g)*4.)*.55;}
void main(){vec3 d=ray(),col=vec3(0.);float t=cyl(d,1.),y=E.y+t*d.y;
 if(y<FL){ // the magic circle, once a door, now the floor
  t=(FL-E.y)/d.y;vec3 p=E+d*t;float r=length(p.xz)/.94,an=atan(p.x,-p.z);float bd=r>.825?0.:1.;
  // only the rim of binary turns. lit runs 0 to 1, and each stroke appears at its own moment
  float a2=an+(bd<.5?T*.035:0.);vec2 uv=vec2(sin(a2),-cos(a2))*r*.5+.5;vec3 k=r<1.02?texture2D(ci,uv).rgb:vec3(0.);float w=texture2D(tm,uv).r;
  float dr=smoothstep(w-.008,w,lit)*step(.002,lit);float pen=smoothstep(.028,0.,lit-w)*step(w,lit)*step(lit,.999)*step(.002,lit);
  vec3 hue=mix(mix(vec3(.62,.34,1.),vec3(1.,.45,.86),bd<.5?.1:.3),vec3(1.,.82,.18),k.b);col+=hue*k.g*(.42+1.5*fla)*dr+mix(hue,vec3(1.),.45*(1.-.7*k.b)+.5*fla)*k.r*dr*1.15+vec3(1.,.8,1.)*(k.r*3.+k.g)*pen;col+=vec3(.46,.30,.78)*(k.r*.62+k.g*.10)*gho*(1.-dr);
  if(zap>.003)col+=(spk(p.xz*5.+3.,.30,1.)+spk(p.xz*8.5+17.,.42,2.)+spk(p.xz*15.+31.,.5,3.)*.8)*zap*smoothstep(1.12,.95,r);
  vec2 q=vec2(an/TU*120.+240.,r*17.);float g=gly(48.+bit(floor(q),240.),fract(q));col+=vec3(.42,.2,.95)*g*(.08+.10*rv)*(r>1.?1.6:.55)*max(rv,.35*dr);
  if(r>1.)col+=vec3(.55,.24,1.)*exp(-(r-1.)*9.)*(.16+.75*fla)*min(1.,lit*1.7);col+=vec3(.10,.04,.22)*rv+vec3(.16,.05,.30)*fla*exp(-r*.9);
 }else if(y<YT){ // the wall
  float w=TU/${N}.,an=atan(E.x+t*d.x,-(E.z+t*d.z));vec2 q=vec2(an/w+${N}.,(y+.21)/w),gv,id;float ed;hx(q,gv,id,ed);
  float row=abs(id.y)<.4?0.:abs(id.y-.866)<.4?1.:-1.,c0=floor(mod(id.x+.02,${N}.)),ix=row<0.?-9.:c0+row*${N}.;float s=row<0.?0.:floor(texture2D(sl,vec2((ix+.5)/${N * 2}.,.5)).r*255.+.5);
  float rn=h1(vec2(c0,id.y*3.+5.)),k=rv*2.5-(.25+(y-FL)*1.0+.55*rn),on=clamp(k*3.,0.,1.),ig=on*(1.-smoothstep(.0,.8,k));
  float hv=1.-step(.5,abs(ix-hov));float tr0=(h1(vec2(floor(gv.y*26.),floor(T*7.)))-.5)*(hv*.10+ig*.5);vec2 g2=gv+vec2(tr0,0.);
  vec2 f0=vec2((id.x+g2.x)*24.+240.,-q.y*15.+400.),ce=floor(f0),f=fract(f0);float cr=h1(vec2(ce.x,77.)),tr=fract(cr*5.+T*(.07+.07*cr)-ce.y/40.);float g=gly(48.+bit(vec2(mod(ce.x,${N * 24}.),ce.y),${N * 24}.),f);
  vec3 v=vec3(.030,.012,.075)+vec3(.45,.20,1.)*g*(.13+.75*pow(tr,5.));if(cr>.92)v+=vec3(.9,.2,.6)*g*pow(tr,5.)*.6;
  vec2 uv=g2/vec2(1.,1.1547)+.5;uv.y=1.-uv.y;
  if(s>.5){float n=s-1.;vec2 cl=vec2(mod(n,6.),floor(n/6.));vec3 im=texture2D(at,(cl+clamp(uv,.004,.996))/vec2(6.,6.)).rgb;
   if(s<${NCH}.5){float m=im.r;v+=m*(vec3(1.,.84,1.)*g*(1.25+.5*pow(tr,7.))+vec3(.42,.17,.78)*(.8+.3*sin(T*1.1+rn*6.)));}
   else v=im*(.93+.07*sin(q.y*320.))+vec3(.5,.3,1.)*g*pow(tr,12.)*.35;
   v*=1.+.22*hv;}
  vec3 ln=s<.5?vec3(.36,.16,.75):s<${NCH}.5?vec3(.80,.55,1.):s<${NCH + OPEN}.5?vec3(1.):vec3(.50,.32,.85);if(hv>.5)ln=vec3(1.,.42,.78);
  v=mix(v,vec3(.02,.006,.05),smoothstep(.035,.028,ed));v+=ln*smoothstep(.034,.024,ed)*smoothstep(.006,.014,ed)+ln*exp(-max(ed-.03,0.)*26.)*.22;
  col=v*on+vec3(1.,.5,.9)*ig*(g*.8+smoothstep(.06,.02,ed));col+=vec3(.34,.12,.62)*exp(-(y-FL)*7.)*(.8*rv+fla);
 }else{ // the dome, and the one hexagon at the very top
  vec3 o=E-vec3(0.,YT,0.);float b=dot(o,d);t=-b+sqrt(max(0.,b*b-dot(o,o)+1.));vec3 n=o+d*t;float th=acos(clamp(n.y,-1.,1.));vec2 dr=n.xz/max(length(n.xz),1e-4);vec2 q=dr*th/.42,gv,id;float ed;hx(q,gv,id,ed);
  float rn=h1(id+7.),k=rv*2.5-(1.1+(1.6-th)*.6+.5*rn),on=clamp(k*3.,0.,1.);vec2 f0=vec2(q.x*20.+400.,q.y*13.+400.),ce=floor(f0);float cr=h1(vec2(ce.x,31.)),tr=fract(cr*3.+T*(.05+.06*cr)-ce.y/36.),g=gly(48.+bit(ce,320.),fract(f0));
  vec3 v=vec3(.026,.010,.066)+vec3(.45,.20,1.)*g*(.10+.6*pow(tr,5.)*(.5+rn));vec3 ln=vec3(.34,.15,.72);
  if(dot(id,id)<.1){float hv=1.-step(.5,abs(-1.-hov)),fk=.88+.08*sin(T*2.1)+.04*sin(T*5.3);v=vec3(1.,.93,.56)*(.92+.12*hv)*fk-vec3(.30,.32,.26)*g;v*=.70+.55*smoothstep(0.,.4,ed);ln=vec3(1.,.93,.55);}
  else v+=vec3(.9,.75,.3)*exp(-max(length(q)-.5,0.)*2.6)*.34;
  v=mix(v,vec3(.02,.006,.05),smoothstep(.035,.028,ed));v+=ln*smoothstep(.034,.024,ed)*smoothstep(.006,.014,ed);v+=vec3(.7,.42,1.)*smoothstep(.02,.0,abs(th-1.5708))*.7;col=v*on;
 }
 // loose digits falling between you and the wall
 for(int i=0;i<2;i++){float fi=float(i),r=i==0?.68:.46,N=i==0?132.:84.,tt=cyl(d,r);vec3 p=E+d*tt;if(p.y<FL||p.y>1.5)continue;vec2 f0=vec2(atan(p.x,-p.z)/TU*N+N,-p.y*(i==0?14.:9.)/r*.72+300.),ce=floor(f0);float cr=h1(vec2(ce.x,fi*9.+3.)),tr=fract(cr*9.+T*(.10+.10*cr)-ce.y/(26.+20.*cr));float g=gly(48.+bit(vec2(mod(ce.x,N),ce.y),160.),fract(f0));col+=mix(vec3(.42,.18,.95),vec3(.95,.75,1.),pow(tr,16.))*g*step(.72,cr)*pow(tr,5.)*(i==0?.62:.36)*rv;}
 // and a few drifting up past your nose
 if(zap>.003){vec2 z=P2()/min(W.x,W.y);z.x+=.012*sin(z.y*9.+T);col+=(spk(vec2(z.x*4.+40.,z.y*4.+T*.35),.62,5.)+spk(vec2(z.x*7.+60.,z.y*7.+T*.8),.66,6.)*.9)*zap;}
 gl_FragColor=vec4(tone(col),1.);}`;
FS.back =
  HD +
  R3 +
  `// a back room: Level 0, except the wallpaper is binary
bool wall(vec2 c){if(c.y==-2.&&abs(c.x)<1.5)return true;if(abs(c.x)<1.5&&abs(c.y)<1.5)return false;return h1(c+vec2(13.,57.))>.70;}
void main(){vec3 d=ray();const float S=1.7,LO=-.75,HI=.85;vec2 o=E.xz/S+.5,c=floor(o),rd=d.xz;rd+=vec2(1e-5);vec2 dl=abs(1./rd),st=sign(rd),sd=(st*(c-o)+st*.5+.5)*dl;float t=40.;float sx=0.;bool hit=false;
 for(int i=0;i<26;i++){float s;if(sd.x<sd.y){s=sd.x;sd.x+=dl.x;c.x+=st.x;sx=1.;}else{s=sd.y;sd.y+=dl.y;c.y+=st.y;sx=0.;}if(wall(c)){t=s*S;hit=true;break;}}
 float y=E.y+d.y*t;vec3 col;float fk=.93+.05*sin(T*1.7)+.02*sin(T*7.);
 if(y<LO){t=(LO-E.y)/d.y;vec2 p=(E+d*t).xz;float n=h1(floor(p*90.)),m=h1(floor(p*7.));col=vec3(.50,.42,.20)*(.72+.28*n+.10*m);}
 else if(y>HI){t=(HI-E.y)/d.y;vec2 p=(E+d*t).xz/S+.5,q=fract(p*4.);float e=min(min(q.x,1.-q.x),min(q.y,1.-q.y));col=vec3(.80,.75,.52)*(.78+.12*h1(floor(p*260.)))*mix(.62,1.,smoothstep(.0,.05,e));vec2 l=fract(p);if(l.x>.25&&l.x<.75&&l.y>.5&&l.y<.75){float dead=step(.86,h1(floor(p)+3.));col=mix(vec3(1.25,1.2,.95)*fk,vec3(.42,.38,.22),dead);}}
 else{vec3 p=E+d*t;float a=sx>.5?p.z:p.x;vec2 f0=vec2(a*17.+400.,-(y)*11.+100.),ce=floor(f0);float g=gly(48.+bit(ce,320.),fract(f0));col=vec3(.80,.69,.33)*(sx>.5?.80:.94);col*=.95+.05*step(.5,fract(a*4.25));col-=vec3(.16,.15,.08)*g*step(.36,h1(vec2(ce.x,4.)));col*=.86+.14*smoothstep(LO,LO+.5,y);if(y<LO+.07)col=vec3(.62,.54,.28);
  if(sx<.5&&c.y==-2.&&abs(c.x)<1.5&&d.z<0.){vec2 q=vec2(p.x+.56,y);float fr=max(abs(q.x)-.30,y-.36);if(fr<.035)col=vec3(.36,.30,.14);if(fr<0.){float sn=h1(floor(vec2(p.x,y)*90.)+floor(T*8.));col=vec3(.012,.010,.006)+vec3(.12,.11,.07)*sn*smoothstep(.0,-.30,fr);}
   vec2 z=(vec2(p.x-1.6,y-.02))/.36,gz=abs(z);float hd=max(dot(gz,vec2(.5,.8660254)),gz.x);float gl=exp(-max(hd-.8660254,0.)*5.);col=mix(col,vec3(.45,.20,.75),gl*.55);if(hd<.8660254){vec2 u=vec2(p.x*30.+90.,-y*19.+T*1.4+100.);float gg=gly(48.+bit(floor(u),200.),fract(u));col=vec3(.06,.02,.14)+vec3(.80,.52,1.)*gg+vec3(1.,.55,.9)*smoothstep(.80,.8660254,hd);}}}
 float lt=exp(-t*.13);col*=mix(.42,1.22,lt);col=mix(vec3(.24,.19,.07),col,exp(-t*.085));col*=.955+.045*sin(gl_FragCoord.y/D*2.1);gl_FragColor=vec4(mix(col,col.grb*vec3(.6,1.1,.6),flip*.6),1.);}`;
FS.hex = FS.hex
  .replace("void main(){if", "uniform float warm;void main(){if")
  .replace(
    "gl_FragColor=vec4(tone(v),1.)*grow;",
    "v=mix(tone(v),vec3(1.05,.88,.40)*(dot(v,vec3(.4,.5,.3))+.25),warm);gl_FragColor=vec4(v,1.)*grow;",
  );
