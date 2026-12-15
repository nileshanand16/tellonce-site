// The hero background: ribbons of light that fan out from one point (the logo's branching line), drawn live in
// WebGL. Each ribbon is a glass strip with bright edges, and lines of a real context file and real tellonce commands
// scroll along it as faint mono text: from far away it reads as light, close up it reads as your file travelling.
//
// Motion: the ribbons grow out of their source point on load, sway slowly, lean toward the pointer, and fade as the
// page scrolls. It renders only while on screen. With reduced motion it draws one finished frame and stops.
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  Group,
  HalfFloatType,
  Mesh,
  PerspectiveCamera,
  Points,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const MONO = '"SF Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

// Text that travels on the ribbons: a context file and the commands that move it. All real CLI vocabulary.
const LINES = [
  '# My rules  - Use pnpm, not npm  - Keep pull requests small  - Never push straight to main  ',
  '$ tellonce add rules "Use pnpm"  ✓ written to 3 tools  $ tellonce sync  ~/.claude/CLAUDE.md  ',
  '- OpenAI key: [redacted]  <!-- tellonce:start -->  # About me  - iOS developer. Swift and SwiftUI.  ',
  '~/.codex/AGENTS.md  ~/.gemini/GEMINI.md  $ tellonce check  0 to fix, 2 warnings  $ tellonce restore  ',
  '# Side project (private)  stays here  $ tellonce status  - Ask before running migrations  ',
  '<!-- tellonce:end -->  $ tellonce unsync  - Run the tests before you say it works  ✓ synced  ',
];

const GLYPH_W = 2048;
const ROW = 44;
// About one row of text per 0.3 units of ribbon width.
const rowsAcross = (width) => Math.max(1, Math.round(width / 0.3));

function glyphTexture() {
  const W = GLYPH_W;
  const c = Object.assign(document.createElement('canvas'), { width: W, height: ROW * LINES.length });
  const g = c.getContext('2d');
  g.font = `500 30px ${MONO}`;
  g.fillStyle = '#ffffff';
  g.textBaseline = 'middle';
  LINES.forEach((line, i) => {
    // Repeat each line across the full width so the texture wraps without a seam in the middle of a word.
    let x = 0;
    const w = g.measureText(line).width;
    while (x < W) {
      g.fillText(line, x, i * ROW + ROW / 2);
      x += w;
    }
  });
  const t = new CanvasTexture(c);
  t.wrapS = RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

// A flat strip that follows a curve, twisting a little, narrow at both ends. uv.x runs along it, uv.y across.
function ribbonGeometry(curve, width, segments, twist, phase) {
  const frames = curve.computeFrenetFrames(segments, false);
  const pos = new Float32Array((segments + 1) * 2 * 3);
  const uv = new Float32Array((segments + 1) * 2 * 2);
  const idx = [];
  const dir = new Vector3();
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = curve.getPointAt(t);
    const a = phase + twist * t * Math.PI;
    dir.copy(frames.normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(frames.binormals[i], Math.sin(a));
    const w = width * (0.25 + 0.75 * Math.sin(Math.PI * clamp(t * 1.1, 0, 1)));
    for (let s = 0; s < 2; s++) {
      const k = (i * 2 + s) * 3;
      const side = s - 0.5;
      pos[k] = p.x + dir.x * w * side;
      pos[k + 1] = p.y + dir.y * w * side;
      pos[k + 2] = p.z + dir.z * w * side;
      uv[(i * 2 + s) * 2] = t;
      uv[(i * 2 + s) * 2 + 1] = s;
    }
    if (i < segments) {
      const a0 = i * 2;
      idx.push(a0, a0 + 1, a0 + 2, a0 + 1, a0 + 3, a0 + 2);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('uv', new BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const ribbonVertex = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  uniform float uWave;
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vUv = uv;
    vec3 p = position + normal * sin(uTime * 0.55 + uv.x * 7.0 + uPhase) * uWave;
    vec4 wp = modelMatrix * vec4(p, 1.0);
    vN = normalize(mat3(modelMatrix) * normal);
    vV = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const ribbonFragment = /* glsl */ `
  uniform sampler2D uGlyphs;
  uniform vec3 uA;
  uniform vec3 uB;
  uniform vec3 uRim;
  uniform float uTime;
  uniform float uSpeed;
  uniform float uRepeat;
  uniform float uRow;
  uniform float uRows;
  uniform vec2 uRes;
  uniform float uGlyph;
  uniform float uBody;
  uniform float uEdge;
  uniform float uReveal;
  uniform float uFade;
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    float along = vUv.x;
    float across = abs(vUv.y - 0.5) * 2.0; // 0 in the middle, 1 at the edges
    // Grows out of the source point: only the part already reached is drawn, with a bright head.
    float reached = 1.0 - smoothstep(uReveal - 0.08, uReveal, along);
    float head = smoothstep(uReveal - 0.06, uReveal, along) * reached;
    float ends = smoothstep(0.0, 0.1, along) * (1.0 - smoothstep(0.8, 1.0, along));
    float edge = smoothstep(0.86, 0.995, across);
    float fres = pow(max(1.0 - abs(dot(normalize(vN), normalize(vV))), 1e-4), 3.0); // pow(0, y) is NaN on some GPUs
    // Lines of the file, several rows across the ribbon, each drifting at its own pace.
    float r = floor(vUv.y * uRows);
    float line = mod(r + uRow, 6.0);
    float pace = 1.0 + mod(r, 3.0) * 0.35;
    float gu = along * uRepeat - uTime * uSpeed * pace + r * 0.37;
    float fv = fract(vUv.y * uRows);
    // Keep every letter upright and unmirrored on screen, whichever way the strip turns:
    // a negative Jacobian means the text would be mirrored; a downward v means it would be upside down.
    float du_x = dFdx(along), du_y = dFdy(along), dv_x = dFdx(vUv.y), dv_y = dFdy(vUv.y);
    float mirrored = step(du_x * dv_y - du_y * dv_x, 0.0);
    if (mirrored > 0.5) { fv = 1.0 - fv; dv_y = -dv_y; }
    if (dv_y < 0.0) { fv = 1.0 - fv; gu = -gu; }
    vec2 g = vec2(gu, (line + fv) / 6.0);
    float glyph = texture2D(uGlyphs, g).r * (1.0 - smoothstep(0.55, 0.9, across));
    // Quieter behind the headline, so the words in front always win.
    vec2 sc = (gl_FragCoord.xy / uRes - 0.5) * vec2(1.0, 1.4);
    glyph *= mix(0.2, 1.0, smoothstep(0.12, 0.42, length(sc)));
    vec3 col = mix(uA, uB, along);
    col = mix(col, uRim, clamp(edge + fres * 0.6, 0.0, 1.0));
    float a = uBody + edge * uEdge + fres * 0.1 + glyph * uGlyph + head * 1.2;
    a *= ends * reached * uFade;
    gl_FragColor = vec4(col * (0.6 + edge * 1.5 + head * 2.0), a);
  }
`;

const dustVertex = /* glsl */ `
  uniform float uTime;
  uniform float uPixel;
  attribute float aSeed;
  varying float vSeed;
  void main() {
    vSeed = aSeed;
    vec3 p = position;
    p.y += mod(uTime * (0.05 + aSeed * 0.08) + aSeed * 20.0, 14.0) - 7.0;
    p.x += sin(uTime * 0.2 + aSeed * 30.0) * 0.3;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = uPixel * (1.0 + aSeed * 2.5) * (8.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const dustFragment = /* glsl */ `
  uniform float uFade;
  varying float vSeed;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d) * (0.25 + vSeed * 0.5) * uFade;
    vec3 col = mix(vec3(0.75, 0.62, 1.0), vec3(0.55, 0.95, 0.65), step(0.93, vSeed));
    gl_FragColor = vec4(col, a);
  }
`;

export function startHeroRibbons(canvas, host) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 40rem)').matches;
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  } catch {
    host.classList.add('no-webgl');
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));

  const scene = new Scene();
  scene.background = new Color('#121319');
  const camera = new PerspectiveCamera(40, 2, 0.1, 100);
  camera.position.set(0, 0, 10);

  const world = new Group();
  scene.add(world);
  const glyphs = glyphTexture();

  // Every ribbon starts at one point, low and behind on the left, and fans out across the screen.
  const S = new Vector3(-9.5, -5.5, -6);
  const violet = '#7a6cf0';
  const lilac = '#b18cf5';
  const pale = '#ddcdff';
  const specs = [
    // [points, width, twist, colour from, colour to, rim, body, edge, glyph, text row, speed]
    [[S, new Vector3(-4.5, -2.8, 1.5), new Vector3(1, -1.2, 3.6), new Vector3(6, 1.8, 1.2), new Vector3(12, 4.5, -3)], 2.2, 0.35, '#3a2f8f', lilac, pale, 0.012, 0.55, 0.16, 0, 0.05],
    [[S, new Vector3(-5, -1.2, -3), new Vector3(0, 1.8, -2.4), new Vector3(5.5, 3.2, -4.5), new Vector3(13, 1.5, -9)], 1.5, 0.5, '#2c2a7a', violet, pale, 0.012, 0.5, 0.15, 1, 0.04],
    [[S, new Vector3(-6, -4, -1), new Vector3(0, -3.6, -0.5), new Vector3(6.5, -1.8, -2.5), new Vector3(13, -2.6, -6)], 1.2, 0.6, '#2a2366', violet, lilac, 0.01, 0.45, 0.13, 2, 0.06],
    [[S, new Vector3(-6.5, 0.5, -5), new Vector3(-1, 3.4, -5.5), new Vector3(4, 5.2, -7), new Vector3(10, 7.5, -11)], 1.1, 0.4, '#241f5c', '#5b4a8f', lilac, 0.008, 0.35, 0.1, 3, 0.035],
    // Two thin strands: green for the prompt, pale violet for the file.
    [[S, new Vector3(-3.5, -0.8, -1), new Vector3(1.5, 0.4, 0.6), new Vector3(6.5, 3.4, -1), new Vector3(12, 6, -4)], 0.07, 0, '#2f6b3a', '#6bd97a', '#b9f5c2', 0.35, 0.5, 0, 4, 0.08],
    [[S, new Vector3(-4.5, -4.4, 1), new Vector3(1, -2.6, 2.6), new Vector3(7, -0.4, 1), new Vector3(12, 1.2, -2)], 0.06, 0, '#4a3f8f', pale, '#ffffff', 0.3, 0.45, 0, 5, 0.08],
  ];

  const ribbons = specs.map(([pts, width, twist, a, b, rim, body, edge, glyph, row, speed], i) => {
    const curve = new CatmullRomCurve3(pts, false, 'centripetal');
    const mat = new ShaderMaterial({
      vertexShader: ribbonVertex,
      fragmentShader: ribbonFragment,
      uniforms: {
        uGlyphs: { value: glyphs },
        uA: { value: new Color(a) },
        uB: { value: new Color(b) },
        uRim: { value: new Color(rim) },
        uTime: { value: 0 },
        uPhase: { value: i * 1.7 },
        uWave: { value: width > 0.5 ? 0.18 : 0.08 },
        uSpeed: { value: speed },
        // Letters keep their shape: as many pixels of text per unit along the ribbon as across it.
        uRepeat: { value: (curve.getLength() * (ROW * rowsAcross(width))) / width / GLYPH_W },
        uRows: { value: rowsAcross(width) },
        uRes: { value: new Vector2(1, 1) },
        uRow: { value: row },
        uGlyph: { value: glyph },
        uBody: { value: body },
        uEdge: { value: edge },
        uReveal: { value: still ? 1.2 : 0 },
        uFade: { value: 1 },
      },
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      blending: AdditiveBlending,
    });
    const mesh = new Mesh(ribbonGeometry(curve, width, 320, twist, i * 0.8), mat);
    world.add(mesh);
    return { mesh, mat, delay: i * 0.12 };
  });

  // Dust: soft motes drifting up through the dark, a few of them green.
  const N = small ? 220 : 480;
  const dpos = new Float32Array(N * 3);
  const seed = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    dpos[i * 3] = (Math.random() - 0.5) * 26;
    dpos[i * 3 + 1] = (Math.random() - 0.5) * 14;
    dpos[i * 3 + 2] = -Math.random() * 14 + 3;
    seed[i] = Math.random();
  }
  const dgeo = new BufferGeometry();
  dgeo.setAttribute('position', new BufferAttribute(dpos, 3));
  dgeo.setAttribute('aSeed', new BufferAttribute(seed, 1));
  const dmat = new ShaderMaterial({
    vertexShader: dustVertex,
    fragmentShader: dustFragment,
    uniforms: { uTime: { value: 0 }, uPixel: { value: renderer.getPixelRatio() * 1.6 }, uFade: { value: 1 } },
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  scene.add(new Points(dgeo, dmat));

  // Light only blooms where it is brighter than white: the ribbon edges and the growing heads.
  const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, target);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new Vector2(1, 1), 0.75, 0.6, 0.82);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  const resize = () => {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    composer.setSize(width, height);
    const pr = renderer.getPixelRatio();
    ribbons.forEach((r) => r.mat.uniforms.uRes.value.set(width * pr, height * pr));
    camera.aspect = width / height;
    // Portrait screens see less width: step back so the fan still reads.
    camera.position.z = camera.aspect < 1 ? 10 + (1 - camera.aspect) * 9 : 10;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  const pointer = new Vector2();
  const lean = new Vector2();
  window.addEventListener(
    'pointermove',
    (e) => pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1),
    { passive: true },
  );

  const setTime = (t) => {
    ribbons.forEach((r) => (r.mat.uniforms.uTime.value = t));
    dmat.uniforms.uTime.value = t;
  };

  if (still) {
    setTime(12);
    composer.render();
    return;
  }

  let visible = false;
  let raf = 0;
  const start = performance.now();
  const frame = (now) => {
    const time = (now - start) / 1000;
    setTime(time);

    lean.lerp(pointer, 0.04);
    const r = host.getBoundingClientRect();
    const scroll = clamp(-r.top / (r.height || 1), 0, 1);
    world.rotation.set(
      -lean.y * 0.06 + Math.sin(time * 0.13) * 0.03,
      lean.x * 0.1 + Math.sin(time * 0.1) * 0.04,
      Math.sin(time * 0.08) * 0.03,
    );
    world.position.y = scroll * 1.6;
    camera.position.x = lerp(camera.position.x, lean.x * 0.35, 0.05);
    camera.position.y = lerp(camera.position.y, lean.y * 0.2 - scroll * 0.6, 0.05);
    camera.lookAt(0, -scroll * 0.6, 0);

    const fade = 1 - scroll * 0.85;
    for (const rb of ribbons) {
      const t = clamp((time - 0.2 - rb.delay) / 2.2, 0, 1);
      rb.mat.uniforms.uReveal.value = (1 - Math.pow(1 - t, 3)) * 1.2;
      rb.mat.uniforms.uFade.value = fade;
    }
    dmat.uniforms.uFade.value = fade * clamp(time / 2, 0, 1);

    composer.render();
    raf = visible ? requestAnimationFrame(frame) : 0;
  };

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting && !document.hidden;
    if (visible && !raf) raf = requestAnimationFrame(frame);
  }).observe(host);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) visible = false;
    else if (host.getBoundingClientRect().bottom > 0 && !raf) {
      visible = true;
      raf = requestAnimationFrame(frame);
    }
  });
}
