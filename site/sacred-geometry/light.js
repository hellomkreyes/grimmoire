/* The light. Draws a figure's threads as brush strokes, lets them shed smoke,
   then lays everything over a painted, grainy ground. Plain WebGL2, no library.

   Per frame:  ground -> strokes -> wisps (feedback) -> glow (blur) -> final picture */

const Light = (() => {
  const NOISE = `
    float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
    float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
    float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*noise(p); p=mat2(1.6,1.2,-1.2,1.6)*p+3.1; a*=.5; } return s; }`;
  const HEAD = '#version 300 es\nprecision highp float;\n';
  const QUAD = HEAD + `out vec2 uv; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); uv=p; gl_Position=vec4(p*2.-1.,0,1); }`;

  const STROKE_V = HEAD + `
    layout(location=0) in vec4 a; layout(location=1) in vec4 b;          // x y z hue
    layout(location=2) in vec4 sa; layout(location=3) in vec4 sb;        // paint time, alpha, width, thread
    layout(location=4) in vec2 ea; layout(location=5) in vec2 eb;        // position along, wobble
    uniform vec2 res, mid; uniform float scale, t, px; uniform vec2 tilt;
    out vec2 st; out float when, alpha, hue, along, thread;
    vec3 place(vec4 p, vec2 e, float id){
      vec3 q=p.xyz; float r=length(q);
      q*=1.+.03*sin(t*.628)+.018*sin(r*5.-t*.9);                          // breathing, and a ripple outward
      float k=e.y*.0045; id*=1.7;
      q+=k*vec3(sin(q.y*6.+t*.8+id),sin(q.x*6.-t*.7+id*1.3),sin(q.x*5.+t*.6+id));
      vec2 w=tilt+vec2(.1*sin(t*.31),.07*sin(t*.23+1.));
      q=vec3(q.x*cos(w.x)+q.z*sin(w.x),q.y,q.z*cos(w.x)-q.x*sin(w.x));
      q=vec3(q.x,q.y*cos(w.y)-q.z*sin(w.y),q.y*sin(w.y)+q.z*cos(w.y));
      return vec3(mid+q.xy*scale/(1.-q.z*.22),q.z);
    }
    void main(){
      vec2 c=vec2((gl_VertexID&1)*2-1,(gl_VertexID>>1)*2-1);
      vec3 A=place(a,ea,sa.w),B=place(b,eb,sa.w); vec2 d=B.xy-A.xy; float l=length(d);
      bool dot_=ea.y==0.&&l<.01; d=l<.001?vec2(1,0):d/l; vec2 n=vec2(-d.y,d.x);
      float e=c.y*.5+.5, depth=.72+.42*mix(A.z,B.z,e);
      float w=max(sa.z*px*(dot_?1.:2.2),1.5)*mix(1.,depth+.2,.5);
      vec2 p=mix(A.xy,B.xy,e)+n*c.x*w+(dot_?d*c.y*w:vec2(0));
      st=vec2(c.x,dot_?c.y:0.); when=mix(sa.x,sb.x,e); alpha=sa.y*clamp(depth+.2,.25,1.3); hue=mix(a.w,b.w,e);
      along=mix(ea.x,eb.x,e); thread=sa.w;
      gl_Position=sa.w!=sb.w?vec4(2,2,2,1):vec4(p/res*2.-1.,0,1);
    }`;
  const STROKE_F = HEAD + NOISE + `
    in vec2 st; in float when, alpha, hue, along, thread; out vec4 o;
    uniform float T, t; uniform vec3 pal[4];
    vec3 tint(float h){ h=clamp(h+.1*sin(t*.3+thread*.05),0.,1.)*3.; return h<1.?mix(pal[0],pal[1],h):h<2.?mix(pal[1],pal[2],h-1.):mix(pal[2],pal[3],h-2.); }
    void main(){
      float age=T-when; if(age<0.) discard;
      float core=exp(-dot(st,st)*4.5)-.011;
      float load=.5+.75*noise(vec2(along*26.,thread*3.7));                // paint running thin and thick
      float hair=.62+.6*noise(vec2(along*150.,st.x*3.+thread*7.));         // bristles
      if(st.y!=0.) load=hair=1.;
      float wet=1.+2.6*exp(-age*2.2);                                      // the fresh end of the stroke shines
      o=vec4(tint(hue)*max(core,0.)*alpha*load*hair*wet*smoothstep(0.,.12,age),1);
    }`;
  const WISP_F = HEAD + NOISE + `
    in vec2 uv; out vec4 o; uniform sampler2D prev, ink; uniform vec2 res, mid, stir, stirAt; uniform float scale, t, dt;
    float pot(vec2 p){ return noise(p*2.6+vec2(t*.11,-t*.07))+.5*noise(p*6.1-vec2(t*.13,t*.09)); }
    void main(){
      vec2 p=(uv*res-mid)/scale; float e=.03, h=pot(p);
      vec2 flow=vec2(pot(p+vec2(0,e))-h,h-pot(p+vec2(e,0)))/e*.1;          // curling smoke
      flow+=p*.035+vec2(-p.y,p.x)*.05;                                     // drifting outward, slowly turning
      vec2 s=p-stirAt; flow+=stir*exp(-dot(s,s)*14.);
      vec3 c=texture(prev,uv-flow*dt*scale/res).rgb*exp(-dt*(.95+.5*dot(p,p)));
      o=vec4(min(c+texture(ink,uv).rgb*dt*.9,vec3(6)),1);
    }`;
  const BLUR_F = HEAD + `
    in vec2 uv; out vec4 o; uniform sampler2D src, more; uniform vec2 step_; uniform float add;
    void main(){ vec3 c=vec3(0); float w=0.; for(int i=-5;i<=5;i++){ float k=exp(-float(i*i)*.09); c+=k*(texture(src,uv+step_*float(i)).rgb+add*texture(more,uv+step_*float(i)).rgb); w+=k; } o=vec4(c/w,1); }`;
  const GROUND_F = HEAD + NOISE + `
    in vec2 uv; out vec4 o; uniform vec2 res, mid; uniform float scale, t; uniform vec3 wash[2];
    void main(){
      vec2 p=(uv*res-mid)/scale; float r=length(p);
      vec2 q=vec2(fbm(p*1.1+t*.03),fbm(p*1.1+7.-t*.025));
      float n=fbm(p*1.5+q*2.2+t*.02), m=fbm(p*.8-q*1.7+20.);
      vec3 c=mix(wash[0],wash[1],smoothstep(.36,.62,m));
      c*=.1+1.15*smoothstep(.25,.8,n);
      c+=.35*mix(wash[1],wash[0],smoothstep(.3,.6,m))*exp(-r*r*1.6)*(.75+.25*sin(t*.628));
      o=vec4(c*(.3+.9*exp(-r*r*.42)),1);
    }`;
  const FINAL_F = HEAD + NOISE + `
    in vec2 uv; out vec4 o; uniform sampler2D ground, ink, wisp, near, far; uniform vec2 res, mid; uniform float scale, t, px, tick; uniform vec3 pal[4];
    void main(){
      vec2 f=uv*res, p=(f-mid)/scale; float r=length(p);
      float tooth=noise(f/px*.9)*.6+noise(f/px*.33+9.)*.4;                 // paper
      float chalk=smoothstep(.16,.72,tooth);
      vec2 d=p/max(r,.001);
      float ray=noise(d*34.+r*1.5)*noise(d*13.-t*.06+r);                   // brushed fringe outside the rim
      float fringe=ray*smoothstep(.9,1.05,r)*exp(-max(r-1.,0.)*4.2);
      vec2 off=d*(1.1+1.2*r)*px/res;                                        // colour splits toward the edge
      vec3 k=vec3(texture(ink,uv+off).r,texture(ink,uv).g,texture(ink,uv-off).b);
      vec3 w=texture(wisp,uv).rgb;
      vec3 c=texture(ground,uv).rgb*(.55+.75*tooth);
      c+=fringe*mix(pal[2],pal[3],noise(d*3.+t*.05))*.55;
      c+=k*(.45+.75*chalk)+w*(.5+.5*tooth)*.62+texture(near,uv).rgb*.5+texture(far,uv).rgb*.6;
      c=1.-exp(-c*1.15);
      vec2 g=floor(f/px*1.4);
      float grain=hash(g+tick*17.3)+hash(g*1.3+tick*9.1+40.)-1.;
      c+=grain*(.05+.09*sqrt(max(c,0.))*(1.-c*.6));
      o=vec4(c,1);
    }`;

  const rgb = h => [1, 3, 5].map(i => pow22(parseInt(h.slice(i, i + 2), 16) / 255));
  const pow22 = v => v ** 1.5;            // between sRGB and linear: keeps the pigments rich

  return function create(canvas) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!gl) return null;
    const half = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');

    const program = (v, f) => {
      const p = gl.createProgram();
      for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
        const sh = gl.createShader(k); gl.shaderSource(sh, s); gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(sh));
        gl.attachShader(p, sh);
      }
      gl.linkProgram(p);
      const at = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
      for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(p, i), name = u.name.replace('[0]', ''); at[name] = [gl.getUniformLocation(p, u.name), u.type]; }
      return { p, at };
    };
    const use = (prog, values) => {
      gl.useProgram(prog.p); let unit = 0;
      for (const k in values) {
        const u = prog.at[k]; if (!u) continue; const v = values[k], [loc, type] = u;
        if (type === gl.SAMPLER_2D) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v.tex); gl.uniform1i(loc, unit++); }
        else if (type === gl.FLOAT) gl.uniform1f(loc, v);
        else if (type === gl.FLOAT_VEC2) gl.uniform2fv(loc, v);
        else gl.uniform3fv(loc, v);
      }
    };
    const target = (w, h) => {
      const tex = gl.createTexture(), fb = gl.createFramebuffer();
      w = Math.max(2, w | 0); h = Math.max(2, h | 0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, half ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, half ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      return { tex, fb, w, h };
    };
    const into = t => { gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.fb : null); gl.viewport(0, 0, t ? t.w : canvas.width, t ? t.h : canvas.height); };
    const fill = () => { gl.bindVertexArray(blank); gl.drawArrays(gl.TRIANGLES, 0, 3); };

    const P = { stroke: program(STROKE_V, STROKE_F), wisp: program(QUAD, WISP_F), blur: program(QUAD, BLUR_F), ground: program(QUAD, GROUND_F), final: program(QUAD, FINAL_F) };
    const blank = gl.createVertexArray(), vao = gl.createVertexArray();
    const live = gl.createBuffer(), still = gl.createBuffer();
    gl.bindVertexArray(vao);
    const attr = (buf, loc, size, stride, off) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, off); gl.vertexAttribDivisor(loc, 1); };
    // each instance is a piece of thread: this point and the next one in the same buffer
    attr(live, 0, 4, 16, 0); attr(live, 1, 4, 16, 16);
    attr(still, 2, 4, 24, 0); attr(still, 3, 4, 24, 24); attr(still, 4, 2, 24, 16); attr(still, 5, 2, 24, 40);

    let R = null, fig = null, data = null, count = 0, pal = null, wash = null;

    return {
      gl,
      resize(w, h) {
        if (R && canvas.width === w && canvas.height === h) return;
        canvas.width = w; canvas.height = h;
        if (R) for (const t of Object.values(R)) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); }
        R = { ink: target(w, h), a: target(w / 2, h / 2), b: target(w / 2, h / 2), n1: target(w / 4, h / 4), n2: target(w / 4, h / 4), f1: target(w / 12, h / 12), f2: target(w / 12, h / 12), ground: target(w / 5, h / 5) };
      },
      figure(f) {
        fig = f; count = f.groups.reduce((s, g) => s + g.n * (g.segs + 1), 0);
        data = new Float32Array(count * 4); const s = new Float32Array(count * 6); let k = 0, id = 0;
        for (const g of f.groups) for (let i = 0; i < g.n; i++, id++) for (let j = 0; j <= g.segs; j++) {
          const u = j / g.segs;
          s.set([g.at + (g.n > 1 ? i / (g.n - 1) * g.span : 0) + u * g.dur, g.a, g.size ? g.size(i) : g.w, id, u, g.wob], k); k += 6;
        }
        gl.bindBuffer(gl.ARRAY_BUFFER, still); gl.bufferData(gl.ARRAY_BUFFER, s, gl.STATIC_DRAW);
        gl.bindBuffer(gl.ARRAY_BUFFER, live); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
        pal = new Float32Array(f.pal.flatMap(rgb)); wash = new Float32Array(f.wash.flatMap(rgb));
      },
      // v: { t, T, dt, mid, scale, px, tilt, stir, stirAt, tick, show }
      draw(v) {
        const res = [canvas.width, canvas.height], o = [0, 0, 0, 0]; let k = 0;
        for (const g of fig.groups) for (let i = 0; i < g.n; i++) for (let j = 0; j <= g.segs; j++) {
          g.f(i, j / g.segs, v.t, o); data[k++] = o[0]; data[k++] = o[1]; data[k++] = o[2]; data[k++] = o[3];
        }
        gl.bindBuffer(gl.ARRAY_BUFFER, live); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);

        into(R.ink); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
        use(P.stroke, { ...v, res, pal }); gl.bindVertexArray(vao);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count - 1);
        gl.disable(gl.BLEND);

        into(R.b); use(P.wisp, { ...v, res, prev: R.a, ink: R.ink }); fill();
        [R.a, R.b] = [R.b, R.a];
        if (v.show === false) return;

        const blur = (to, src, more, add, x, y) => { into(to); use(P.blur, { src, more, add, step_: [x, y] }); fill(); };
        blur(R.n1, R.ink, R.a, .5, 1.3 / R.n1.w, 0); blur(R.n2, R.n1, R.n1, 0, 0, 1.3 / R.n1.h);
        blur(R.f1, R.n2, R.n2, 0, 1.4 / R.f1.w, 0); blur(R.f2, R.f1, R.f1, 0, 0, 1.4 / R.f1.h);
        into(R.ground); use(P.ground, { ...v, res, wash }); fill();
        into(null); use(P.final, { ...v, res, pal, ground: R.ground, ink: R.ink, wisp: R.a, near: R.n2, far: R.f2 }); fill();
      },
    };
  };
})();
