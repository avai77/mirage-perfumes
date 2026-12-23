/**
 * HERO PICTURE WITH A LIVE MIRAGE
 * ------------------------------------------------------------------
 * A normal <picture> is always there, so the hero shows instantly and works
 * everywhere. On top of it a small WebGL program redraws the same picture
 * with moving water, heat haze above the horizon and a thin trail of vapour
 * rising from the bottle, like the flame in the logo.
 *
 * It stays off when the visitor prefers less motion or has data saving on,
 * pauses when the hero is scrolled away, and if anything fails the still
 * picture simply remains.
 */
import { useEffect, useRef } from 'react';
import { publicUrl } from '../utils/format';

/** Where things are inside each picture, 0..1 from the left / from the top. */
const SCENES = {
  wide: { horizon: 0.5, foot: 0.765, x: 0.746, halfWidth: 0.085, capTop: 0.36, ratio: 2400 / 1350 },
  tall: { horizon: 0.505, foot: 0.7, x: 0.5, halfWidth: 0.17, capTop: 0.38, ratio: 1080 / 1620 },
};

const VERTEX = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }';

const FRAGMENT = `
precision highp float;
uniform sampler2D img;
uniform vec2 size;      // canvas size in pixels
uniform vec4 fit;       // object-fit: cover -> xy scale, zw offset
uniform vec4 scene;     // horizon, foot of the bottle, bottle x, bottle half width
uniform float capTop, ratio, t;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p){ return noise(p) * .55 + noise(p * 2.1 + 7.) * .3 + noise(p * 4.3 + 3.) * .15; }

void main(){
  vec2 uv = gl_FragCoord.xy / size; uv.y = 1. - uv.y;
  uv = uv * fit.xy + fit.zw;
  float dx = abs(uv.x - scene.z);

  // The bottle itself must stay perfectly still.
  float bottle = (1. - smoothstep(scene.w, scene.w * 1.25, dx)) * step(uv.y, scene.y);

  // Water: waves grow towards the viewer.
  float depth = max(uv.y - mix(scene.x, scene.y, 1. - smoothstep(scene.w, scene.w * 1.6, dx)), 0.);
  float wave = sin(uv.y * 150. / (1. + depth * 4.) - t * 1.3 + noise(vec2(uv.x * 7., t * .25)) * 4.);
  float ripple = wave * smoothstep(0., .16, depth) * .0034;

  // Heat haze: a trembling band just around the horizon.
  float band = exp(-pow((uv.y - scene.x) / .11, 2.));
  float haze = (noise(vec2(uv.x * 14., uv.y * 60. - t * 1.4)) - .5) * band * .011;

  vec2 q = uv + vec2(ripple + haze, ripple * .35) * (1. - bottle);
  vec3 c = texture2D(img, q).rgb;

  // Vapour from the cap.
  float up = (capTop - uv.y) / capTop;
  if (up > 0. && up < 1.) {
    float sway = (fbm(vec2(up * 2.2 - t * .22, t * .07)) - .5) * .34 * up;
    float d = (uv.x - scene.z) * ratio - sway;
    float w = mix(.008, .085, up);
    float body = exp(-d * d / (w * w));
    float strands = smoothstep(.32, .8, fbm(vec2(d / w * 1.1 + 5., up * 3.6 - t * .42)));
    float fade = smoothstep(0., .07, up) * pow(1. - up, 1.6);
    c = mix(c, vec3(.74, .44, .2), body * strands * fade * .6);
  }
  gl_FragColor = vec4(c, 1.);
}`;

/** Starts the animation. Returns a function that stops it. */
function animate(canvas: HTMLCanvasElement, img: HTMLImageElement): () => void {
  const gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
  if (!gl) return () => {};

  const program = gl.createProgram();
  for (const [type, code] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return () => {};
  gl.useProgram(program);

  // One big triangle that covers the whole canvas.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);

  const at = (name: string) => gl.getUniformLocation(program, name);
  const u = { size: at('size'), fit: at('fit'), scene: at('scene'), capTop: at('capTop'), ratio: at('ratio'), t: at('t') };

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [key, value] of [
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
  ]) gl.texParameteri(gl.TEXTURE_2D, key, value);

  let loaded = '';
  /** Matches the canvas to the picture: same size, same crop (object-fit: cover). */
  const layout = () => {
    if (loaded !== img.currentSrc) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      loaded = img.currentSrc;
    }
    const scene = img.naturalWidth > img.naturalHeight ? SCENES.wide : SCENES.tall;
    const box = img.getBoundingClientRect();
    // Full sharpness is not needed for moving water; this keeps phones cool.
    const density = Math.min(window.devicePixelRatio, 1.75);
    canvas.width = Math.round(box.width * density);
    canvas.height = Math.round(box.height * density);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const boxRatio = box.width / box.height;
    const sx = Math.min(1, boxRatio / scene.ratio);
    const sy = Math.min(1, scene.ratio / boxRatio);
    const [px, py] = getComputedStyle(img).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
    gl.uniform2f(u.size, canvas.width, canvas.height);
    gl.uniform4f(u.fit, sx, sy, (1 - sx) * px, (1 - sy) * py);
    gl.uniform4f(u.scene, scene.horizon, scene.foot, scene.x, scene.halfWidth);
    gl.uniform1f(u.capTop, scene.capTop);
    gl.uniform1f(u.ratio, scene.ratio);
  };

  let frame = 0;
  let last = 0;
  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    if (now - last < 30) return; // about 30 frames a second is enough
    last = now;
    gl.uniform1f(u.t, now / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    canvas.classList.add('hero__canvas--on');
  };

  const resize = new ResizeObserver(layout);
  resize.observe(img);
  img.addEventListener('load', layout);
  const onScreen = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry.isIntersecting) frame = requestAnimationFrame(draw);
  });
  onScreen.observe(canvas);
  const onLost = () => canvas.classList.remove('hero__canvas--on');
  canvas.addEventListener('webglcontextlost', onLost);

  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    onScreen.disconnect();
    img.removeEventListener('load', layout);
    canvas.removeEventListener('webglcontextlost', onLost);
  };
}

export function HeroScene() {
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const img = imgRef.current!;
    const canvas = canvasRef.current!;
    const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let stop = () => {};
    let gone = false;
    img.decode().then(() => {
      if (!gone) stop = animate(canvas, img);
    }).catch(() => { /* the still picture stays */ });
    return () => {
      gone = true;
      stop();
    };
  }, []);

  return (
    <div className="hero__scene" aria-hidden="true">
      <picture>
        <source media="(min-width: 1000px)" srcSet={`${publicUrl('/hero/wide-1600.webp')} 1600w, ${publicUrl('/hero/wide.webp')} 2400w`} sizes="100vw" />
        <img ref={imgRef} src={publicUrl('/hero/tall.webp')} width="1080" height="1620" alt="" fetchPriority="high" />
      </picture>
      <canvas ref={canvasRef} className="hero__canvas" />
    </div>
  );
}
