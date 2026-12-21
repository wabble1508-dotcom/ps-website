import {
  Clock,
  IcosahedronGeometry,
  Mesh,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";

// Flüssige 3D-Form für die Startseite: eine Kugel, deren Oberfläche per Rauschen (Simplex-Noise)
// im Grafikprozessor verformt wird. Reagiert auf Maus und Scrollen. Wird nur nachgeladen,
// wenn WebGL verfügbar ist und keine reduzierte Bewegung gewünscht ist (siehe LiquidCanvas.tsx).

export type LiquidVariant = "hero" | "ambient";

export type LiquidHandle = {
  setScroll: (progress: number) => void;
  setPaused: (paused: boolean) => void;
  dispose: () => void;
};

const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.0-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;vec4 s1=floor(b1)*2.0+1.0;vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
`;

const VERTEX = /* glsl */ `
uniform float uTime;
uniform float uAmp;
uniform float uFreq;
uniform vec2 uMouse;
uniform float uScroll;
uniform float uPulse;
uniform vec3 uPulseDir;
uniform float uEnergy;
varying vec3 vNormal;
varying vec3 vView;
varying float vDisp;
${NOISE}

float disp(vec3 p){
  float t=uTime*0.22;
  float n=snoise(p*uFreq+vec3(t,t*0.7,-t*0.5));
  n+=0.45*snoise(p*uFreq*2.1+vec3(-t*1.3,t,t*0.8)+n*0.6);
  // Maus zieht die Oberfläche in ihre Richtung
  vec3 m=normalize(vec3(uMouse,0.9));
  float pull=pow(max(dot(normalize(p),m),0.0),3.0);
  // Klick/Antippen: Welle, die vom angetippten Punkt über die Form läuft
  float ang=dot(normalize(p),uPulseDir);
  float ripple=uPulse*0.16*sin(ang*9.0-uTime*11.0)*smoothstep(-0.4,1.0,ang);
  return n*(uAmp+uScroll*0.25+uEnergy*0.14)+pull*0.18+ripple;
}

vec3 orth(vec3 v){return abs(v.x)>abs(v.z)?vec3(-v.y,v.x,0.0):vec3(0.0,-v.z,v.y);}

void main(){
  vec3 p=position;
  vec3 n=normalize(normal);
  float d=disp(p);
  vec3 displaced=p+n*d;
  // Normale aus Nachbarpunkten neu berechnen, damit das Licht die Wellen zeigt
  float e=0.01;
  vec3 t1=normalize(orth(n));
  vec3 t2=normalize(cross(n,t1));
  vec3 pa=p+t1*e; vec3 pb=p+t2*e;
  vec3 da=pa+normalize(pa)*disp(pa);
  vec3 db=pb+normalize(pb)*disp(pb);
  vec3 nn=normalize(cross(da-displaced,db-displaced));
  vNormal=normalize(normalMatrix*nn);
  vec4 mv=modelViewMatrix*vec4(displaced,1.0);
  vView=normalize(-mv.xyz);
  vDisp=d;
  gl_Position=projectionMatrix*mv;
}
`;

const FRAGMENT = /* glsl */ `
uniform float uTime;
uniform float uAlpha;
uniform float uEnergy;
varying vec3 vNormal;
varying vec3 vView;
varying float vDisp;

// Farbverlauf in Markenfarben (Türkis/Petrol) mit leichtem Schimmer
vec3 palette(float t){
  vec3 a=vec3(0.18,0.42,0.50);
  vec3 b=vec3(0.30,0.40,0.38);
  vec3 c=vec3(1.0,1.0,1.0);
  vec3 d=vec3(0.55,0.62,0.72);
  return a+b*cos(6.28318*(c*t+d));
}

void main(){
  vec3 n=normalize(vNormal);
  vec3 v=normalize(vView);
  float fres=pow(1.0-max(dot(n,v),0.0),2.4);
  vec3 base=palette(vDisp*1.4+n.y*0.25+uTime*0.03);
  vec3 deep=vec3(0.02,0.07,0.10);
  vec3 col=mix(deep,base,0.55+0.45*n.y);
  // Zwei weiche Lichter + Glanzpunkt
  vec3 l1=normalize(vec3(-0.6,0.8,0.6));
  vec3 l2=normalize(vec3(0.8,-0.2,0.5));
  float spec=pow(max(dot(reflect(-l1,n),v),0.0),48.0);
  col+=vec3(0.49,0.89,0.93)*max(dot(n,l2),0.0)*0.25;
  col+=spec*0.9;
  col+=fres*vec3(0.55,0.92,0.98)*(0.9+uEnergy*0.7);
  col+=uEnergy*0.06*vec3(0.49,0.89,0.93);
  gl_FragColor=vec4(col,uAlpha);
}
`;

export function createLiquidScene(canvas: HTMLCanvasElement, variant: LiquidVariant): LiquidHandle {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 50);
  camera.position.set(0, 0, 6);

  const isHero = variant === "hero";
  const detail = window.innerWidth < 768 ? 48 : 96;
  const geometry = new IcosahedronGeometry(isHero ? 1.15 : 1.8, detail);
  const uniforms = {
    uTime: { value: 0 },
    uAmp: { value: isHero ? 0.2 : 0.18 },
    uFreq: { value: isHero ? 0.7 : 0.6 },
    uMouse: { value: new Vector2(0, 0) },
    uScroll: { value: 0 },
    uAlpha: { value: isHero ? 1 : 0.55 },
    uPulse: { value: 0 },
    uPulseDir: { value: new Vector3(0, 0, 1) },
    uEnergy: { value: 0 },
  };
  const material = new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms,
    transparent: !isHero,
  });
  const mesh = new Mesh(geometry, material);
  scene.add(mesh);

  const mouseTarget = new Vector2(0, 0);
  let scroll = 0;
  let paused = false;
  let raf = 0;
  const clock = new Clock();

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // Am Rechner rechts neben dem Text, auf dem Handy mittig dahinter
    const wide = w / h > 1.1;
    mesh.position.x = isHero ? (wide ? 1.75 : 0) : wide ? -1.9 : 0;
    mesh.position.y = isHero ? (wide ? 0 : 0.6) : 0;
    const s = isHero ? (wide ? 1 : 0.85) : 1;
    mesh.scale.setScalar(s);
  };

  const onPointer = (e: PointerEvent) => {
    mouseTarget.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  };
  // Ziehen dreht die Form, nach dem Loslassen läuft sie mit Schwung aus
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let spinX = 0;
  let spinY = 0;
  let tiltX = 0;
  const onDrag = (e: PointerEvent) => {
    if (!dragging) return;
    spinY = (e.clientX - lastX) * 0.006;
    spinX = (e.clientY - lastY) * 0.004;
    lastX = e.clientX;
    lastY = e.clientY;
  };
  const onUp = () => {
    if (dragging) document.documentElement.style.userSelect = "";
    dragging = false;
  };
  // Klick oder Antippen irgendwo im Kopfbereich: Welle vom angetippten Punkt aus
  const onDown = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    if (e.clientY < r.top || e.clientY > r.bottom) return;
    // Ziehen nur im Bereich der Form (am Rechner rechte Hälfte), nicht auf Text oder Knöpfen
    const wide = r.width / r.height > 1.1;
    const onShape = !wide || e.clientX > r.left + r.width * 0.5;
    if (onShape && !(e.target as Element | null)?.closest?.("a,button,input,label,select,textarea,p,h1,h2,li")) {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      document.documentElement.style.userSelect = "none";
    }
    onPointer(e);
    const x = ((e.clientX - r.left) / r.width) * 2 - 1;
    const y = -(((e.clientY - r.top) / r.height) * 2 - 1);
    uniforms.uPulseDir.value.set(x - mesh.position.x / 3, y - mesh.position.y / 3, 0.9).normalize();
    uniforms.uPulse.value = 1;
  };
  // Über Knöpfen mit data-liquid-energy wird die Form lebendiger und heller
  let energyTarget = 0;
  const onOver = (e: PointerEvent) => {
    energyTarget = (e.target as Element | null)?.closest?.("[data-liquid-energy]") ? 1 : 0;
  };
  // Schnelles Scrollen lässt sie kurz aufwallen
  let lastScrollY = window.scrollY;
  let scrollKick = 0;
  const onScrollKick = () => {
    scrollKick = Math.min(scrollKick + Math.abs(window.scrollY - lastScrollY) / 600, 0.8);
    lastScrollY = window.scrollY;
  };

  const tick = () => {
    raf = requestAnimationFrame(tick);
    if (paused) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    uniforms.uTime.value += dt;
    uniforms.uMouse.value.lerp(mouseTarget, 0.05);
    uniforms.uPulse.value *= Math.pow(0.18, dt); // klingt in ca. 1,5 s ab
    scrollKick *= Math.pow(0.1, dt);
    uniforms.uEnergy.value += (Math.max(energyTarget, scrollKick) - uniforms.uEnergy.value) * 0.06;
    uniforms.uScroll.value += (scroll - uniforms.uScroll.value) * 0.08;
    mesh.rotation.y += dt * 0.08 + uniforms.uMouse.value.x * dt * 0.25 + spinY;
    tiltX = Math.max(-1.2, Math.min(1.2, tiltX + spinX));
    if (!dragging) {
      spinY *= Math.pow(0.04, dt); // Schwung klingt aus
      spinX *= Math.pow(0.04, dt);
      tiltX *= Math.pow(0.5, dt);
    } else {
      spinY *= 0.6;
      spinX *= 0.6;
    }
    mesh.rotation.x = uniforms.uMouse.value.y * 0.25 + uniforms.uScroll.value * 0.6 + tiltX;
    if (isHero) mesh.position.y += ((canvas.clientWidth / canvas.clientHeight > 1.1 ? 0 : 0.6) + uniforms.uScroll.value * 0.9 - mesh.position.y) * 0.1;
    renderer.render(scene, camera);
  };

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("pointerdown", onDown, { passive: true });
  window.addEventListener("pointermove", onDrag, { passive: true });
  window.addEventListener("pointerup", onUp, { passive: true });
  window.addEventListener("pointercancel", onUp, { passive: true });
  window.addEventListener("pointerover", onOver, { passive: true });
  window.addEventListener("scroll", onScrollKick, { passive: true });
  tick();

  return {
    setScroll: (p) => {
      scroll = p;
    },
    setPaused: (p) => {
      paused = p;
      if (!p) clock.getDelta();
    },
    dispose: () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onDrag);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("scroll", onScrollKick);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
