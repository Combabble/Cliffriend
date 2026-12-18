import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { AppSettings, CliffAvatarId } from '../types';
import { clamp } from '../utils/storage';

interface CliffCanvasProps {
  progress: number; // 0 (burning/0 HP) to 1 (healthy/100 HP)
  avatar: CliffAvatarId;
  wornAccessories: string[];
  settings: AppSettings;
  onTap: () => void;
}

interface AvatarPalette {
  oceanDeep: [number, number, number];
  oceanShallow: [number, number, number];
  landCool: [number, number, number];
  landWarm: [number, number, number];
  atmCool: [number, number, number];
  iceBias: number;
}

const AVATAR_PALETTES: Record<CliffAvatarId, AvatarPalette> = {
  classic: {
    oceanDeep: [10, 55, 145],
    oceanShallow: [40, 140, 205],
    landCool: [45, 120, 40],
    landWarm: [170, 125, 75],
    atmCool: [0.3, 0.6, 1.0],
    iceBias: 0,
  },
  pastel: {
    oceanDeep: [120, 165, 235],
    oceanShallow: [170, 220, 248],
    landCool: [145, 225, 185],
    landWarm: [242, 182, 195],
    atmCool: [0.75, 0.65, 1.0],
    iceBias: 0.03,
  },
  cyber: {
    oceanDeep: [8, 18, 36],
    oceanShallow: [14, 48, 82],
    landCool: [0, 225, 175],
    landWarm: [235, 70, 120],
    atmCool: [0.0, 0.95, 0.85],
    iceBias: -0.04,
  },
  ice: {
    oceanDeep: [18, 78, 155],
    oceanShallow: [85, 195, 235],
    landCool: [120, 210, 205],
    landWarm: [175, 165, 155],
    atmCool: [0.55, 0.88, 1.0],
    iceBias: 0.14,
  },
  solarpunk: {
    oceanDeep: [12, 110, 140],
    oceanShallow: [48, 190, 185],
    landCool: [95, 185, 65],
    landWarm: [235, 175, 70],
    atmCool: [0.45, 0.9, 0.55],
    iceBias: -0.02,
  },
};

export const CliffCanvas: React.FC<CliffCanvasProps> = ({
  progress,
  avatar,
  wornAccessories,
  settings,
  onTap,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglError, setWebglError] = useState(false);

  const stateRef = useRef({
    progress,
    avatar,
    wornAccessories,
    settings,
    onTap,
  });
  stateRef.current = { progress, avatar, wornAccessories, settings, onTap };

  const wearFnRef = useRef<((ids: string[]) => void) | null>(null);
  const forceRebuildRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    wearFnRef.current?.(wornAccessories);
  }, [wornAccessories]);

  useEffect(() => {
    forceRebuildRef.current?.();
  }, [avatar]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      setWebglError(true);
      return;
    }

    const W = 512;
    const H = 256;
    const N = W * H;
    const TAU = Math.PI * 2;

    const hs = (x: number, y: number, z: number) => {
      let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177);
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    };
    const fd = (t: number) => t * t * (3 - 2 * t);
    const lp = (a: number, b: number, t: number) => a + (b - a) * t;
    const vn = (x: number, y: number, z: number) => {
      const xi = Math.floor(x),
        yi = Math.floor(y),
        zi = Math.floor(z);
      const xf = fd(x - xi),
        yf = fd(y - yi),
        zf = fd(z - zi);
      return lp(
        lp(
          lp(hs(xi, yi, zi), hs(xi + 1, yi, zi), xf),
          lp(hs(xi, yi + 1, zi), hs(xi + 1, yi + 1, zi), xf),
          yf
        ),
        lp(
          lp(hs(xi, yi, zi + 1), hs(xi + 1, yi, zi + 1), xf),
          lp(hs(xi, yi + 1, zi + 1), hs(xi + 1, yi + 1, zi + 1), xf),
          yf
        ),
        zf
      );
    };
    const fbm = (x: number, y: number, z: number, o: number) => {
      let s = 0,
        a = 0.5,
        f = 1,
        n = 0;
      for (let i = 0; i < o; i++) {
        s += a * vn(x * f, y * f, z * f);
        n += a;
        a *= 0.5;
        f *= 2.03;
      }
      return s / n;
    };

    const HT = new Float32Array(N);
    const CK = new Float32Array(N);
    const LT = new Float32Array(N);
    const IN = new Float32Array(N);
    const YY = new Float32Array(N);

    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        const k = j * W + i;
        const ph = ((i + 0.5) / W) * TAU;
        const th = ((j + 0.5) / H) * Math.PI;
        const x = -Math.cos(ph) * Math.sin(th);
        const y = Math.cos(th);
        const z = Math.sin(ph) * Math.sin(th);
        HT[k] = clamp((fbm(x * 1.7 + 3, y * 1.7, z * 1.7, 5) - 0.5) * 2.1 + 0.5, 0, 1);
        LT[k] = fbm(x * 5 + 9, y * 5, z * 5, 3);
        CK[k] = 1 - Math.abs(2 * fbm(x * 4 + 20, y * 4 + 5, z * 4, 3) - 1);
        IN[k] = fbm(x * 6 + 40, y * 6, z * 6, 2);
        YY[k] = Math.abs(y);
      }
    }

    const mkCanvas = (w: number, h: number) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      return c;
    };

    const cC = mkCanvas(W, H);
    const cE = mkCanvas(W, H);
    const cB = mkCanvas(W, H);
    const cc = cC.getContext('2d')!;
    const img = cc.createImageData(W, H);

    {
      const ce = cE.getContext('2d')!;
      const ie = ce.createImageData(W, H);
      const cb = cB.getContext('2d')!;
      const ib = cb.createImageData(W, H);
      for (let k = 0; k < N; k++) {
        const t = HT[k] > 0.5 ? Math.pow(clamp((CK[k] - 0.9) / 0.1, 0, 1), 1.5) : 0;
        const o = k * 4;
        ie.data[o] = 255 * t;
        ie.data[o + 1] = 105 * t;
        ie.data[o + 2] = 12 * t;
        ie.data[o + 3] = 255;
        const b = clamp((Math.max(HT[k], 0.46) - 0.46) / 0.54, 0, 1) * 255;
        ib.data[o] = ib.data[o + 1] = ib.data[o + 2] = b;
        ib.data[o + 3] = 255;
      }
      ce.putImageData(ie, 0, 0);
      cb.putImageData(ib, 0, 0);
    }

    const tC = new THREE.CanvasTexture(cC);
    const tE = new THREE.CanvasTexture(cE);
    const tB = new THREE.CanvasTexture(cB);
    tC.colorSpace = tE.colorSpace = THREE.SRGBColorSpace;

    const buildTexture = (p: number, avatarId: CliffAvatarId) => {
      const pal = AVATAR_PALETTES[avatarId] || AVATAR_PALETTES.classic;
      const heat = 1 - p;
      const sea = 0.36 + 0.2 * p;
      const d = img.data;
      for (let k = 0; k < N; k++) {
        const h = HT[k];
        const o = k * 4;
        let r: number, g: number, b: number;
        if (YY[k] > 0.9 - pal.iceBias + 0.12 * heat - (IN[k] - 0.5) * 0.08) {
          r = 234;
          g = 244;
          b = 252;
        } else if (h < sea) {
          const dp = Math.min(1, (sea - h) * 5);
          const w = heat * 0.55;
          r = pal.oceanShallow[0] + (pal.oceanDeep[0] - pal.oceanShallow[0]) * dp;
          g = pal.oceanShallow[1] + (pal.oceanDeep[1] - pal.oceanShallow[1]) * dp;
          b = pal.oceanShallow[2] + (pal.oceanDeep[2] - pal.oceanShallow[2]) * dp;
          r += (120 - r) * w;
          g += (85 - g) * w;
          b += (55 - b) * w;
        } else {
          const e = (h - sea) / (1 - sea);
          const v = LT[k];
          const cr = pal.landCool[0] + v * 45;
          const cg = pal.landCool[1] + v * 45;
          const cb = pal.landCool[2] + v * 20;
          const wr = pal.landWarm[0] + v * 35;
          const wg = pal.landWarm[1] + v * 30;
          const wb = pal.landWarm[2] + v * 20;
          r = cr + (wr - cr) * heat;
          g = cg + (wg - cg) * heat;
          b = cb + (wb - cb) * heat;
          if (e > 0.35) {
            const t = Math.min(1, (e - 0.35) * 3);
            r += (125 - r) * t;
            g += (118 - g) * t;
            b += (110 - b) * t;
          }
          if (e > 0.55 && p > 0.5) {
            const t = clamp((e - 0.55) * 4, 0, 1) * (p - 0.5) * 2;
            r += (245 - r) * t;
            g += (248 - g) * t;
            b += (252 - b) * t;
          }
          if (e < 0.03) {
            r = 214;
            g = 196;
            b = 140;
          }
          const sc = Math.max(0, heat - 0.45) * 1.6 * (0.5 + CK[k] * 0.5);
          r *= 1 - sc * 0.65;
          g *= 1 - sc * 0.7;
          b *= 1 - sc * 0.6;
        }
        d[o] = r;
        d[o + 1] = g;
        d[o + 2] = b;
        d[o + 3] = 255;
      }
      cc.putImageData(img, 0, 0);
      tC.needsUpdate = true;
    };

    const hAt = (dir: number[], sea: number) => {
      if (Math.abs(dir[1]) > 0.82) return false;
      let ph = Math.atan2(dir[2], -dir[0]);
      if (ph < 0) ph += TAU;
      const row = Math.min(H - 1, Math.max(0, Math.floor((Math.acos(dir[1]) / Math.PI) * H)));
      const col = Math.min(W - 1, Math.max(0, Math.floor((ph / TAU) * W)));
      return HT[row * W + col] > sea + 0.02;
    };

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 30);
    const amb = new THREE.AmbientLight(0x7aa0d0, 0.55);
    const sun = new THREE.DirectionalLight(0xfff0dd, 1.3);
    sun.position.set(3, 1.6, 4);
    scene.add(amb, sun);

    const pivot = new THREE.Group();
    pivot.rotation.z = -0.3;
    pivot.rotation.x = 0.15;
    scene.add(pivot);

    const mat = new THREE.MeshPhongMaterial({
      map: tC,
      bumpMap: tB,
      bumpScale: 1.5,
      emissive: 0xffffff,
      emissiveMap: tE,
      emissiveIntensity: 0,
      specular: 0x222222,
      shininess: 14,
    });
    const planet = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), mat);
    pivot.add(planet);

    // Clouds
    const cw = 256,
      ch = 128;
    const cl = mkCanvas(cw, ch);
    const cx = cl.getContext('2d')!;
    const ci = cx.createImageData(cw, ch);
    for (let j = 0; j < ch; j++) {
      for (let i = 0; i < cw; i++) {
        const ph = ((i + 0.5) / cw) * TAU;
        const th = ((j + 0.5) / ch) * Math.PI;
        const f = fbm(-Math.cos(ph) * Math.sin(th) * 2.6 + 70, Math.cos(th) * 2.6, Math.sin(ph) * Math.sin(th) * 2.6, 4);
        const a = clamp((f - 0.5) * 4.2, 0, 1);
        const o = (j * cw + i) * 4;
        ci.data[o] = ci.data[o + 1] = ci.data[o + 2] = 255;
        ci.data[o + 3] = a * 230;
      }
    }
    cx.putImageData(ci, 0, 0);
    const cloudM = new THREE.MeshPhongMaterial({
      map: new THREE.CanvasTexture(cl),
      transparent: true,
      depthWrite: false,
      opacity: 0.7,
    });
    const clouds = new THREE.Mesh(new THREE.SphereGeometry(1.02, 64, 48), cloudM);
    pivot.add(clouds);

    // Atmosphere
    const atmU = { uC: { value: new THREE.Color(0.3, 0.6, 1) } };
    const atm = new THREE.Mesh(
      new THREE.SphereGeometry(1.14, 64, 48),
      new THREE.ShaderMaterial({
        uniforms: atmU,
        transparent: true,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        vertexShader:
          'varying vec3 vN;void main(){vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'uniform vec3 uC;varying vec3 vN;void main(){float i=pow(max(0.,0.68-dot(vN,vec3(0.,0.,1.))),3.);gl_FragColor=vec4(uC,i);}',
      })
    );
    scene.add(atm);

    // Flames
    const NP = 240;
    const fp = new Float32Array(NP * 3);
    const fz = new Float32Array(NP);
    const fcol = new Float32Array(NP * 3);
    interface FlameParticle {
      d: number[];
      t: number;
      sp: number;
      sz: number;
      w: number;
    }
    const F: FlameParticle[] = [];
    const sp = mkCanvas(64, 64);
    const sg = sp.getContext('2d')!;
    const gr = sg.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, '#fff');
    gr.addColorStop(0.35, '#888');
    gr.addColorStop(1, '#000');
    sg.fillStyle = gr;
    sg.fillRect(0, 0, 64, 64);
    const fU = { map: { value: new THREE.CanvasTexture(sp) }, uS: { value: 1 } };
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.BufferAttribute(fp, 3));
    fg.setAttribute('aSize', new THREE.BufferAttribute(fz, 1));
    fg.setAttribute('aColor', new THREE.BufferAttribute(fcol, 3));
    const fl = new THREE.Points(
      fg,
      new THREE.ShaderMaterial({
        uniforms: fU,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader:
          'attribute float aSize;attribute vec3 aColor;uniform float uS;varying vec3 vC;void main(){vC=aColor;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=aSize*220.*uS/-mv.z;gl_Position=projectionMatrix*mv;}',
        fragmentShader:
          'uniform sampler2D map;varying vec3 vC;void main(){float t=texture2D(map,gl_PointCoord).r;gl_FragColor=vec4(vC,t);}',
      })
    );
    fl.frustumCulled = false;
    planet.add(fl);

    let pd = stateRef.current.progress;
    const getSea = () => 0.36 + 0.2 * pd;
    const spawn = (f: FlameParticle) => {
      for (let a = 0; a < 10; a++) {
        const z = Math.random() * 2 - 1;
        const an = Math.random() * TAU;
        const r = Math.sqrt(1 - z * z);
        f.d = [r * Math.cos(an), z, r * Math.sin(an)];
        f.t = 0;
        f.sp = 0.35 + Math.random() * 0.5;
        f.sz = 0.6 + Math.random() * 0.7;
        f.w = Math.random() * 6;
        if (hAt(f.d, getSea())) return;
      }
    };
    for (let i = 0; i < NP; i++) {
      const f: FlameParticle = { d: [0, 1, 0], t: 0, sp: 0.5, sz: 1, w: 0 };
      spawn(f);
      f.t = Math.random();
      F.push(f);
    }

    const updateFlames = (dt: number, heat: number) => {
      const K = stateRef.current.settings.fx ? Math.round(NP * clamp((heat - 0.35) / 0.65, 0, 1)) : 0;
      for (let i = 0; i < NP; i++) {
        const f = F[i];
        if (i >= K) {
          fz[i] = 0;
          continue;
        }
        f.t += dt * f.sp;
        if (f.t >= 1) spawn(f);
        const t = f.t;
        const hh = 1.01 + 0.26 * t;
        const w = Math.sin(f.w + t * 8) * 0.015;
        const b = 1 - t * t;
        fp[i * 3] = f.d[0] * hh + w;
        fp[i * 3 + 1] = f.d[1] * hh;
        fp[i * 3 + 2] = f.d[2] * hh + w;
        fz[i] = 0.5 * f.sz * (1 - t * 0.55);
        fcol[i * 3] = b;
        fcol[i * 3 + 1] = Math.max(0, 0.75 - t * 0.9) * b;
        fcol[i * 3 + 2] = Math.max(0, 0.2 - t * 0.4) * b;
      }
      fg.attributes.position.needsUpdate = true;
      fg.attributes.aSize.needsUpdate = true;
      fg.attributes.aColor.needsUpdate = true;
    };

    // Face & Accessories (front-facing fixed group)
    const front = new THREE.Group();
    scene.add(front);
    const eyeM = new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 90 });
    const pupM = new THREE.MeshBasicMaterial({ color: 0x222222 });
    [-1, 1].forEach((s) => {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 16), eyeM);
      e.position.set(s * 0.3, 0.16, 0.94);
      e.scale.z = 0.6;
      front.add(e);
      const q = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), pupM);
      q.position.set(s * 0.3, 0.14, 1.0);
      front.add(q);
    });

    const mouthM = new THREE.MeshPhongMaterial({ color: 0x3a2a2a });
    const mouth = new THREE.Mesh(new THREE.BufferGeometry(), mouthM);
    front.add(mouth);
    const setMouth = (p: number) => {
      const k = (p * 2 - 1) * 0.3;
      const zz = (x: number, y: number) => Math.sqrt(Math.max(0.02, 1 - x * x - y * y)) + 0.03;
      const c = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-0.24, -0.2, zz(0.24, 0.2)),
        new THREE.Vector3(0, -0.2 - k, zz(0, 0.2 + k)),
        new THREE.Vector3(0.24, -0.2, zz(0.24, 0.2))
      );
      mouth.geometry.dispose();
      mouth.geometry = new THREE.TubeGeometry(c, 18, 0.024, 8, false);
    };

    const accG = new THREE.Group();
    front.add(accG);
    const dk = () => new THREE.MeshPhongMaterial({ color: 0x1d1d1d, shininess: 90 });
    const col = (c: number) => new THREE.MeshPhongMaterial({ color: c, shininess: 60 });
    const M = (g: THREE.BufferGeometry, m: THREE.Material) => new THREE.Mesh(g, m);

    const MK: Record<string, () => THREE.Group> = {
      sunglasses() {
        const g = new THREE.Group();
        const m = dk();
        [-1, 1].forEach((s) => {
          const b = M(new THREE.BoxGeometry(0.34, 0.24, 0.06), m);
          b.position.set(s * 0.3, 0.16, 1.1);
          g.add(b);
        });
        const br = M(new THREE.BoxGeometry(0.14, 0.04, 0.05), m);
        br.position.set(0, 0.2, 1.1);
        g.add(br);
        return g;
      },
      bow() {
        const g = new THREE.Group();
        const m = col(0xff5fa2);
        [-1, 1].forEach((s) => {
          const c = M(new THREE.ConeGeometry(0.17, 0.34, 16), m);
          c.rotation.z = (s * Math.PI) / 2;
          c.position.x = s * 0.19;
          g.add(c);
        });
        g.add(M(new THREE.SphereGeometry(0.09, 16, 12), col(0xe0457f)));
        g.position.set(0, -0.78, 0.68);
        g.rotation.x = 0.85;
        return g;
      },
      sprout() {
        const g = new THREE.Group();
        const stem = M(new THREE.CylinderGeometry(0.03, 0.04, 0.32, 12), col(0x3ba516));
        stem.position.y = 0.15;
        g.add(stem);
        [-1, 1].forEach((s) => {
          const leaf = M(new THREE.SphereGeometry(0.12, 14, 10), col(0x58cc02));
          leaf.scale.set(1.3, 0.45, 0.8);
          leaf.position.set(s * 0.14, 0.3, 0);
          leaf.rotation.z = s * 0.4;
          g.add(leaf);
        });
        g.position.set(0, 0.98, 0.05);
        return g;
      },
      tophat() {
        const g = new THREE.Group();
        const m = dk();
        const br = M(new THREE.CylinderGeometry(0.55, 0.55, 0.05, 32), m);
        const cr = M(new THREE.CylinderGeometry(0.32, 0.34, 0.42, 32), m);
        const bd = M(new THREE.CylinderGeometry(0.345, 0.345, 0.08, 32), col(0xe84a5f));
        cr.position.y = 0.23;
        bd.position.y = 0.07;
        g.add(br, cr, bd);
        g.position.set(0, 0.98, -0.02);
        g.rotation.x = -0.12;
        return g;
      },
      headphones() {
        const g = new THREE.Group();
        g.add(M(new THREE.TorusGeometry(1.06, 0.05, 12, 48, Math.PI), col(0x1cb0f6)));
        [-1, 1].forEach((s) => {
          const c = M(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 24), col(0x1596d4));
          c.rotation.z = Math.PI / 2;
          c.position.x = s * 1.06;
          g.add(c);
        });
        return g;
      },
      crown() {
        const g = new THREE.Group();
        const m = new THREE.MeshPhongMaterial({
          color: 0xffc800,
          shininess: 100,
          emissive: 0x553a00,
          side: THREE.DoubleSide,
        });
        g.add(M(new THREE.CylinderGeometry(0.34, 0.3, 0.14, 24, 1, true), m));
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * TAU;
          const c = M(new THREE.ConeGeometry(0.07, 0.2, 8), m);
          c.position.set(Math.cos(a) * 0.32, 0.16, Math.sin(a) * 0.32);
          g.add(c);
        }
        g.position.set(0, 1, 0);
        g.rotation.x = -0.1;
        return g;
      },
    };

    const wear = (ids: string[]) => {
      while (accG.children.length) accG.remove(accG.children[0]);
      ids.forEach((id) => {
        if (MK[id]) accG.add(MK[id]());
      });
    };
    wearFnRef.current = wear;
    wear(stateRef.current.wornAccessories);

    let drag = false;
    let lx = 0;
    let moved = 0;
    const onPointerDown = (e: PointerEvent) => {
      drag = true;
      lx = e.clientX;
      moved = 0;
      canvas.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - lx;
      lx = e.clientX;
      moved += Math.abs(dx);
      planet.rotation.y += dx * 0.01;
      clouds.rotation.y += dx * 0.01;
    };
    const onPointerUp = () => {
      drag = false;
      if (moved < 6) stateRef.current.onTap();
    };
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);

    const fit = () => {
      const w = container.clientWidth;
      if (w < 80) return;
      const h = Math.round(Math.min(w, 300));
      renderer.setSize(w, h, false);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      fU.uS.value = renderer.domElement.height / 340;
    };
    const ro = new ResizeObserver(fit);
    ro.observe(container);
    fit();

    let lastB = -1;
    let lastM = -1;
    let lastAvatar: CliffAvatarId = stateRef.current.avatar;
    let lastTime = 0;
    let raf = 0;

    forceRebuildRef.current = () => {
      lastB = -1;
    };

    camera.position.z = 4.2 - stateRef.current.settings.near * 0.02;

    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (t - lastTime) / 1000 || 0);
      lastTime = t;
      if (document.hidden) return;

      const cur = stateRef.current;
      pd += (cur.progress - pd) * Math.min(1, dt * 3);
      const heat = 1 - pd;

      if (Math.abs(pd - lastB) > 0.012 || lastB < 0 || lastAvatar !== cur.avatar) {
        buildTexture(pd, cur.avatar);
        lastB = pd;
        lastAvatar = cur.avatar;
        const pal = AVATAR_PALETTES[cur.avatar] || AVATAR_PALETTES.classic;
        amb.color.setRGB(0.48 + heat * 0.35, 0.63 - heat * 0.2, 0.82 - heat * 0.45);
        sun.color.setRGB(1, 0.94 - heat * 0.3, 0.87 - heat * 0.45);
        atmU.uC.value.setRGB(
          pal.atmCool[0] + heat * (1 - pal.atmCool[0]),
          pal.atmCool[1] - heat * 0.2,
          pal.atmCool[2] * (1 - heat * 0.85)
        );
        cloudM.color.setRGB(1 - heat * 0.55, 1 - heat * 0.6, 1 - heat * 0.65);
        cloudM.opacity = 0.3 + 0.5 * pd;
      }

      if (Math.abs(pd - lastM) > 0.02 || lastM < 0) {
        setMouth(pd);
        lastM = pd;
      }

      mat.emissiveIntensity = clamp((heat - 0.35) / 0.65, 0, 1) * 1.5;
      if (!drag) {
        planet.rotation.y += dt * 0.18 * cur.settings.spin;
        clouds.rotation.y += dt * 0.05 * cur.settings.spin;
      }
      updateFlames(dt, heat);
      camera.position.z += (4.2 - cur.settings.near * 0.02 - camera.position.z) * 0.12;
      renderer.render(scene, camera);
    };

    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      renderer.dispose();
    };
  }, []);

  if (webglError) {
    return (
      <div className="nogl">
        3D Earth rendering is not supported on this device.
      </div>
    );
  }

  return (
    <div ref={containerRef} style={{ width: '100%' }}>
      <canvas ref={canvasRef} id="cv" aria-label="Cliff, interactive 3D Earth mascot" />
    </div>
  );
};
