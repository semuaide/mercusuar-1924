import * as THREE from "three";

export type EntityKind = "wraith" | "diver" | "serpent";

export interface ShadowEntity {
  id: number;
  kind: EntityKind;
  angle: number;
  distance: number;
  speed: number;
  banishProgress: number;
  banishTimeSec: number;
  spawnedAtMs: number;
  firstSpottedAtMs: number | null;
  group: THREE.Group;
  ringMesh: THREE.Mesh;
  eyeMeshes: THREE.Mesh[];
  dissolving: boolean;
  dissolveAge: number;
}

function makeFogTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, "rgba(165, 200, 220, 0.26)");
  grad.addColorStop(0.55, "rgba(96, 138, 165, 0.11)");
  grad.addColorStop(1, "rgba(14, 28, 42, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createVolumetricBeamMaterial(colorHex: number, baseOpacity: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: baseOpacity },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        float along = vUv.y;
        float nearFade = smoothstep(1.0, 0.88, along);
        float farFade = pow(smoothstep(0.0, 0.90, along), 1.35);
        float fresnel = abs(dot(normalize(vNormalView), normalize(vViewPos)));
        float edgeFade = pow(clamp(fresnel, 0.0, 1.0), 1.32);
        float mist = 0.82 + 0.18 * sin(vUv.x * 16.0 + uTime * 1.3 + along * 8.0);
        float alpha = nearFade * farFade * edgeFade * mist * uOpacity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });
}

export class LighthouseScene {
  public readonly renderer: THREE.WebGLRenderer;
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;

  private oceanGeo: THREE.PlaneGeometry;
  private oceanBaseY: Float32Array;
  private oceanColors: Float32Array;
  private oceanMesh: THREE.Mesh;
  private foamRing: THREE.Mesh;
  private buoyGroup: THREE.Group;
  private buoyLight: THREE.PointLight;
  private buoyBulb: THREE.Mesh;

  private lanternRig: THREE.Group;
  private fresnelDrum: THREE.Group;
  private spotLight: THREE.SpotLight;
  private spotTarget: THREE.Object3D;
  private beamInner: THREE.Mesh;
  private beamOuter: THREE.Mesh;
  private beamInnerMat: THREE.ShaderMaterial;
  private beamOuterMat: THREE.ShaderMaterial;
  private ambientLight: THREE.AmbientLight;
  private moonLight: THREE.DirectionalLight;
  private lightningLight: THREE.DirectionalLight;

  private rainGeo: THREE.BufferGeometry;
  private rainPositions: Float32Array;
  private fogSprites: { sprite: THREE.Sprite; baseAngle: number; dist: number; speed: number; baseY: number }[] = [];

  private skyMat: THREE.ShaderMaterial;
  private clockTime = 0;
  private lightningFlash = 0;
  private shakeAmp = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x091726, 0.0128);

    this.camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.2, 260);

    // Storm sky dome with moonlit cloud break & dawn transition
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uDawn: { value: 0 },
        uFlash: { value: 0 },
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec3 vPos;
        void main() {
          vPos = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uDawn;
        uniform float uFlash;
        uniform float uTime;
        varying vec3 vPos;
        void main() {
          float h = clamp(vPos.y * 1.65 + 0.08, 0.0, 1.0);
          vec3 nightHoriz = vec3(0.09, 0.18, 0.27);
          vec3 nightZenith = vec3(0.02, 0.045, 0.085);
          vec3 dawnHoriz = vec3(0.48, 0.30, 0.25);
          vec3 dawnZenith = vec3(0.10, 0.16, 0.27);
          vec3 horiz = mix(nightHoriz, dawnHoriz, uDawn);
          vec3 zenith = mix(nightZenith, dawnZenith, uDawn);
          vec3 col = mix(horiz, zenith, pow(h, 0.68));

          float angle = atan(vPos.x, -vPos.z);
          float cloud1 = sin(angle * 5.0 + uTime * 0.06) * cos(vPos.y * 11.0 - 0.8);
          float cloud2 = sin(angle * 11.0 - uTime * 0.09) * 0.5;
          float cloudMask = smoothstep(0.04, 0.55, vPos.y) * smoothstep(0.85, 0.18, vPos.y);
          col += vec3(0.04, 0.075, 0.115) * (cloud1 + cloud2) * cloudMask;

          vec3 moonDir = normalize(vec3(-0.28, 0.34, -0.89));
          float moonGlow = pow(max(0.0, dot(vPos, moonDir)), 12.0);
          float moonDisc = smoothstep(0.9965, 0.9985, dot(vPos, moonDir));
          col += vec3(0.32, 0.48, 0.66) * moonGlow * 0.72 + vec3(0.84, 0.92, 1.0) * moonDisc * 0.7;

          col += vec3(0.55, 0.70, 0.90) * uFlash * (0.4 + 0.6 * (1.0 - h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.scene.add(new THREE.Mesh(new THREE.SphereGeometry(200, 32, 20), this.skyMat));

    // Storm lighting
    this.ambientLight = new THREE.AmbientLight(0x284764, 0.95);
    this.scene.add(this.ambientLight);
    this.scene.add(new THREE.HemisphereLight(0x4b779e, 0x0a1724, 0.92));
    this.moonLight = new THREE.DirectionalLight(0x7ca9d1, 1.4);
    this.moonLight.position.set(-28, 36, -65);
    this.scene.add(this.moonLight);
    this.lightningLight = new THREE.DirectionalLight(0xd4eaff, 0);
    this.lightningLight.position.set(25, 65, -35);
    this.scene.add(this.lightningLight);

    // Vertex-colored stormy ocean
    this.oceanGeo = new THREE.PlaneGeometry(260, 260, 76, 76);
    this.oceanGeo.rotateX(-Math.PI / 2);
    const pos = this.oceanGeo.attributes.position as THREE.BufferAttribute;
    this.oceanBaseY = new Float32Array(pos.count);
    this.oceanColors = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      this.oceanBaseY[i] = pos.getY(i);
      this.oceanColors[i * 3] = 0.05;
      this.oceanColors[i * 3 + 1] = 0.16;
      this.oceanColors[i * 3 + 2] = 0.25;
    }
    this.oceanGeo.setAttribute("color", new THREE.BufferAttribute(this.oceanColors, 3));
    const oceanMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.2,
      metalness: 0.38,
      flatShading: true,
    });
    this.oceanMesh = new THREE.Mesh(this.oceanGeo, oceanMat);
    this.scene.add(this.oceanMesh);

    // Lighthouse rocky base kept well below lantern gallery so it NEVER occludes the ocean view!
    this.buildIslandBase();
    const foamMat = new THREE.MeshBasicMaterial({
      color: 0xb6d9e8,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
    });
    this.foamRing = new THREE.Mesh(new THREE.RingGeometry(8.5, 12.2, 44), foamMat);
    this.foamRing.rotation.x = -Math.PI / 2;
    this.foamRing.position.y = 0.28;
    this.scene.add(this.foamRing);

    const { buoyGroup, buoyLight, buoyBulb } = this.buildSeaLandmarks();
    this.buoyGroup = buoyGroup;
    this.buoyLight = buoyLight;
    this.buoyBulb = buoyBulb;

    // Drifting sea-fog banks
    const fogTex = makeFogTexture();
    for (let i = 0; i < 22; i++) {
      const mat = new THREE.SpriteMaterial({
        map: fogTex,
        transparent: true,
        opacity: 0.32,
        depthWrite: false,
      });
      const sp = new THREE.Sprite(mat);
      const baseAngle = (i / 22) * Math.PI * 2 + (Math.random() - 0.5) * 0.22;
      const dist = 40 + Math.random() * 28;
      const baseY = 2.6 + Math.random() * 3.8;
      sp.scale.set(22 + Math.random() * 14, 8 + Math.random() * 4.5, 1);
      sp.position.set(Math.sin(baseAngle) * dist, baseY, -Math.cos(baseAngle) * dist);
      this.scene.add(sp);
      this.fogSprites.push({ sprite: sp, baseAngle, dist, speed: 0.014 + Math.random() * 0.018, baseY });
    }

    // Lantern Room Rig (elevated at y = 14.5)
    this.lanternRig = new THREE.Group();
    this.lanternRig.position.set(0, 14.5, 0);
    this.scene.add(this.lanternRig);

    // Camera positioned at the forward lantern gallery glass looking cleanly across the stormy sea
    this.camera.position.set(0, 1.8, 0.55);
    this.camera.rotation.set(-0.22, 0, 0);
    this.lanternRig.add(this.camera);

    this.fresnelDrum = this.buildLanternForeground();
    this.lanternRig.add(this.fresnelDrum);

    // Real golden SpotLight painting a shimmering path across the dark waves & shadows
    this.spotTarget = new THREE.Object3D();
    this.spotTarget.position.set(0, -14.2, -32);
    this.lanternRig.add(this.spotTarget);

    this.spotLight = new THREE.SpotLight(0xffb84d, 440, 135, 0.44, 0.62, 1.0);
    this.spotLight.position.set(0, 0.5, -1.6);
    this.spotLight.target = this.spotTarget;
    this.lanternRig.add(this.spotLight);

    // Silky shader-based volumetric Fresnel beam cones streaming cleanly out from the optic
    const innerGeo = new THREE.ConeGeometry(8.2, 68, 48, 1, true);
    innerGeo.translate(0, -34, 0);
    innerGeo.rotateX(Math.PI / 2 - 0.16);
    this.beamInnerMat = createVolumetricBeamMaterial(0xffcf70, 0.46);
    this.beamInner = new THREE.Mesh(innerGeo, this.beamInnerMat);
    this.beamInner.position.set(0, -0.55, -2.0);
    this.lanternRig.add(this.beamInner);

    const outerGeo = new THREE.ConeGeometry(15.2, 76, 48, 1, true);
    outerGeo.translate(0, -38, 0);
    outerGeo.rotateX(Math.PI / 2 - 0.16);
    this.beamOuterMat = createVolumetricBeamMaterial(0xf0a642, 0.22);
    this.beamOuter = new THREE.Mesh(outerGeo, this.beamOuterMat);
    this.beamOuter.position.set(0, -0.55, -2.0);
    this.lanternRig.add(this.beamOuter);

    // 3D Slanted Storm Rain streaks
    const rainCount = 380;
    this.rainPositions = new Float32Array(rainCount * 6);
    for (let i = 0; i < rainCount; i++) {
      this.resetRaindrop(i, true);
    }
    this.rainGeo = new THREE.BufferGeometry();
    this.rainGeo.setAttribute("position", new THREE.BufferAttribute(this.rainPositions, 3));
    const rainMat = new THREE.LineBasicMaterial({
      color: 0xaad2e8,
      transparent: true,
      opacity: 0.34,
    });
    this.lanternRig.add(new THREE.LineSegments(this.rainGeo, rainMat));
  }

  private resetRaindrop(i: number, randomY: boolean): void {
    const x = (Math.random() - 0.5) * 42;
    const y = randomY ? Math.random() * 24 - 10 : 12 + Math.random() * 6;
    const z = -2.5 - Math.random() * 34;
    const idx = i * 6;
    this.rainPositions[idx] = x;
    this.rainPositions[idx + 1] = y;
    this.rainPositions[idx + 2] = z;
    this.rainPositions[idx + 3] = x - 0.28;
    this.rainPositions[idx + 4] = y - 1.35;
    this.rainPositions[idx + 5] = z;
  }

  private buildIslandBase(): void {
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x16212a, roughness: 0.92, flatShading: true });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 9.2, 4.4, 14), rockMat);
    base.position.y = 1.2;
    this.scene.add(base);

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x2c3842, roughness: 0.88, flatShading: true });
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.8, 9.0, 16), stoneMat);
    tower.position.y = 6.2;
    this.scene.add(tower);
  }

  private buildLanternForeground(): THREE.Group {
    const g = new THREE.Group();
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd09e4b, metalness: 0.78, roughness: 0.28 });
    const darkIronMat = new THREE.MeshStandardMaterial({ color: 0x18222a, metalness: 0.6, roughness: 0.45 });
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0xffe094,
      emissive: 0xffb848,
      emissiveIntensity: 1.5,
      roughness: 0.14,
      metalness: 0.2,
    });

    // Compact 1924 Brass Fresnel Optic neatly tucked at the very bottom-center above the dock
    const drum = new THREE.Group();
    drum.position.set(0, -0.82, -2.05);
    drum.scale.setScalar(0.46);

    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.78, 16), crystalMat);
    drum.add(core);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.56, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), brassMat);
    cap.position.y = 0.36;
    drum.add(cap);
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.32, 10), brassMat);
    finial.position.y = 1.02;
    drum.add(finial);

    for (const ry of [-0.28, -0.06, 0.15, 0.36]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.036, 8, 24), brassMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = ry;
      drum.add(ring);
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.84, 6), brassMat);
      rib.position.set(Math.sin(a) * 0.58, 0, Math.cos(a) * 0.58);
      drum.add(rib);
    }
    g.add(drum);

    // Sleek cast-iron gallery handrail & brass stanchions framing the bottom edge
    const rail = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.032, 8, 28, Math.PI * 0.82), darkIronMat);
    rail.rotation.x = Math.PI / 2;
    rail.rotation.z = Math.PI * 0.09;
    rail.position.set(0, -1.02, -0.2);
    g.add(rail);

    for (const side of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.85, 6), brassMat);
      post.position.set(side * 1.45, -1.42, -2.45);
      g.add(post);
      // Outer glass mullions at far left/right
      const mullion = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 5.4, 6), darkIronMat);
      mullion.position.set(side * 2.4, 0.65, -2.6);
      g.add(mullion);
    }

    const warmLamp = new THREE.PointLight(0xffb85c, 4.5, 8);
    warmLamp.position.set(0, -0.35, -1.6);
    g.add(warmLamp);

    return g;
  }

  private addRockCrag(x: number, z: number, height: number, radius: number, rockMat: THREE.Material): void {
    const crag = new THREE.Group();
    crag.position.set(x, 0, z);
    const parts = [
      { dx: 0, dz: 0, r: radius, h: height, rx: 0.06, rz: 0.08 },
      { dx: -radius * 0.58, dz: radius * 0.25, r: radius * 0.65, h: height * 0.66, rx: -0.09, rz: 0.16 },
      { dx: radius * 0.55, dz: -radius * 0.2, r: radius * 0.58, h: height * 0.54, rx: 0.12, rz: -0.14 },
      { dx: 0.2, dz: radius * 0.55, r: radius * 0.45, h: height * 0.36, rx: 0.15, rz: 0.05 },
    ];
    for (const p of parts) {
      const geo = new THREE.DodecahedronGeometry(p.r, 0);
      geo.scale(1, p.h / (p.r * 1.65), 0.92);
      const mesh = new THREE.Mesh(geo, rockMat);
      mesh.position.set(p.dx, p.h * 0.36, p.dz);
      mesh.rotation.set(p.rx, p.dx * 0.7, p.rz);
      crag.add(mesh);
    }
    const foam = new THREE.Mesh(
      new THREE.RingGeometry(radius * 0.95, radius * 1.55, 18),
      new THREE.MeshBasicMaterial({ color: 0x9ec8dc, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
    );
    foam.rotation.x = -Math.PI / 2;
    foam.position.y = 0.25;
    crag.add(foam);
    this.scene.add(crag);
  }

  private buildSeaLandmarks(): { buoyGroup: THREE.Group; buoyLight: THREE.PointLight; buoyBulb: THREE.Mesh } {
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x1a2834, roughness: 0.9, flatShading: true });
    const rustMat = new THREE.MeshStandardMaterial({ color: 0x5c3326, roughness: 0.82, flatShading: true });

    // 1. North (0°): Twin jagged basalt sea stacks ("Karang Utara") framing the northern channel
    this.addRockCrag(-13.5, -54, 15.5, 4.2, rockMat);
    this.addRockCrag(14.5, -50, 11.5, 3.4, rockMat);

    // 2. East (75°): Blinking Red 1924 Channel Buoy
    const buoyGroup = new THREE.Group();
    const bAngle = (75 * Math.PI) / 180;
    buoyGroup.position.set(Math.sin(bAngle) * 34, 0.5, -Math.cos(bAngle) * 34);
    const buoyBody = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.45, 2.2, 10), rustMat);
    buoyBody.position.y = 0.9;
    buoyGroup.add(buoyBody);
    const buoyCage = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.72, 2.4, 6), rustMat);
    buoyCage.position.y = 3.0;
    buoyGroup.add(buoyCage);
    const buoyBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xff3b2f })
    );
    buoyBulb.position.y = 4.35;
    buoyGroup.add(buoyBulb);
    const buoyLight = new THREE.PointLight(0xff3b2f, 24, 30);
    buoyLight.position.y = 4.4;
    buoyGroup.add(buoyLight);
    this.scene.add(buoyGroup);

    // 3. South (160°): Grounded 1918 Shipwreck silhouette
    const wreckAngle = (160 * Math.PI) / 180;
    const wreck = new THREE.Group();
    wreck.position.set(Math.sin(wreckAngle) * 46, 0.6, -Math.cos(wreckAngle) * 46);
    wreck.rotation.y = 0.7;
    wreck.rotation.z = 0.24;
    const hull = new THREE.Mesh(new THREE.BoxGeometry(12, 3.8, 4.2), rustMat);
    hull.position.y = 1.4;
    wreck.add(hull);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 11.5, 6), rustMat);
    mast.position.set(-1.5, 6.2, 0);
    mast.rotation.z = -0.18;
    wreck.add(mast);
    const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 4.2, 8), rockMat);
    funnel.position.set(2.4, 4.2, 0);
    wreck.add(funnel);
    this.scene.add(wreck);

    // 4. West (250°): Crumbling Old Stone Jetty & Pilings
    const jettyAngle = (250 * Math.PI) / 180;
    const jetty = new THREE.Group();
    jetty.position.set(Math.sin(jettyAngle) * 33, 0.4, -Math.cos(jettyAngle) * 33);
    jetty.rotation.y = -jettyAngle + Math.PI / 2;
    const pier = new THREE.Mesh(new THREE.BoxGeometry(15, 2.2, 3.4), rockMat);
    pier.position.y = 0.8;
    jetty.add(pier);
    for (let i = -5; i <= 5; i += 2.5) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 3.8, 6), rustMat);
      post.position.set(i, 2.1, i % 5 === 0 ? 1.5 : -1.5);
      jetty.add(post);
    }
    this.scene.add(jetty);

    // Outer rocky skerries around horizon
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.42;
      const d = 62 + (i % 3) * 14;
      this.addRockCrag(Math.sin(a) * d, -Math.cos(a) * d, 7.5 + (i % 3) * 3.5, 2.6 + (i % 2), rockMat);
    }

    return { buoyGroup, buoyLight, buoyBulb };
  }

  public createShadowEntity(id: number, kind: EntityKind, angle: number, distance: number, speed: number, banishTimeSec: number): ShadowEntity {
    const group = new THREE.Group();
    const eyeMeshes: THREE.Mesh[] = [];

    // wraith = Penyelam Tenggelam 1924 (brass-helmet diver), diver = Tentakel Kraken Kabut, serpent = Kapal Hantu (1924 schooner)
    const eyeColor = kind === "wraith" ? 0x5fffd0 : kind === "diver" ? 0x8ff4ff : 0x7dff8a;
    const eyeMat = new THREE.MeshBasicMaterial({ color: eyeColor });
    const anim: THREE.Object3D[] = [];
    const foamMat = new THREE.MeshBasicMaterial({ color: 0xe8f6ff, transparent: true, opacity: 0.62, side: THREE.DoubleSide });
    const addFoam = (r: number) => {
      for (let k = 0; k < 2; k++) {
        const ring = new THREE.Mesh(new THREE.RingGeometry(r + k * 0.9, r + k * 0.9 + 0.38, 28), foamMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.25 + k * 0.05;
        ring.userData.foam = k;
        group.add(ring);
        anim.push(ring);
      }
    };

    if (kind === "wraith") {
      const brass = new THREE.MeshStandardMaterial({ color: 0x9a6a34, emissive: 0x2a5a48, emissiveIntensity: 0.18, metalness: 0.78, roughness: 0.42 });
      const verdigris = new THREE.MeshStandardMaterial({ color: 0x3f8a74, metalness: 0.4, roughness: 0.7, flatShading: true });
      const canvasMat = new THREE.MeshStandardMaterial({ color: 0x2a2a22, emissive: 0x0c2a22, emissiveIntensity: 0.25, roughness: 0.95, flatShading: true });
      const rust = new THREE.MeshStandardMaterial({ color: 0x6a3a1c, metalness: 0.55, roughness: 0.8, flatShading: true });
      const weed = new THREE.MeshStandardMaterial({ color: 0x14301c, roughness: 1, flatShading: true });
      const barnacle = new THREE.MeshStandardMaterial({ color: 0xb8b29a, roughness: 1, flatShading: true });

      // Bulky waterlogged canvas suit torso (rounded, barrel-like)
      const torso = new THREE.Mesh(new THREE.SphereGeometry(1.75, 12, 10), canvasMat);
      torso.scale.set(1.05, 1.45, 0.85);
      torso.position.y = 3.1;
      group.add(torso);
      // Rusted brass belt weights
      const belt = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.2, 6, 20), rust);
      belt.rotation.x = Math.PI / 2;
      belt.position.y = 2.2;
      group.add(belt);
      for (const sx of [-0.9, 0, 0.9]) {
        const wgt = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.8, 0.3), rust);
        wgt.position.set(sx, 3.4, 1.42);
        group.add(wgt);
      }
      // Heavy shoulder corselet (breastplate) — broad flattened dome, bolted
      const corselet = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 2.05, 0.85, 16), brass);
      corselet.position.y = 5.05;
      group.add(corselet);
      for (let b = 0; b < 10; b++) {
        const a2 = (b / 10) * Math.PI * 2;
        const bolt = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 5), verdigris);
        bolt.position.set(Math.sin(a2) * 1.82, 4.78, Math.cos(a2) * 1.82);
        group.add(bolt);
      }
      // Big round spherical helmet dome
      const helmet = new THREE.Mesh(new THREE.SphereGeometry(1.35, 18, 14), brass);
      helmet.position.y = 6.45;
      group.add(helmet);
      // Verdigris patina patches
      for (const [px, py, pz] of [[-0.9, 6.9, 0.6], [0.95, 6.1, 0.55], [0.2, 7.5, -0.6], [-0.6, 5.9, -0.9]]) {
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.42, 7, 5), verdigris);
        p.scale.set(1, 0.6, 0.35);
        p.position.set(px, py, pz);
        p.lookAt(0, 6.45, 0);
        group.add(p);
      }
      // Front porthole: thick brass rim + glowing glass + bars
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.15, 8, 22), brass);
      rim.position.set(0, 6.45, 1.3);
      group.add(rim);
      const glass = new THREE.Mesh(new THREE.CircleGeometry(0.6, 20), eyeMat);
      glass.position.set(0, 6.45, 1.28);
      group.add(glass);
      eyeMeshes.push(glass);
      const barMat = new THREE.MeshStandardMaterial({ color: 0x2b2416, metalness: 0.8, roughness: 0.4 });
      for (const bx of [-0.3, 0, 0.3]) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.2, 6), barMat);
        bar.position.set(bx, 6.45, 1.38);
        group.add(bar);
      }
      // Side portholes
      for (const sx of [-1, 1]) {
        const sp = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.09, 6, 14), brass);
        sp.position.set(sx * 1.22, 6.5, 0.45);
        sp.rotation.y = sx * 1.2;
        group.add(sp);
        const sg = new THREE.Mesh(new THREE.CircleGeometry(0.3, 14), eyeMat);
        sg.position.set(sx * 1.21, 6.5, 0.44);
        sg.rotation.y = sx * 1.2;
        group.add(sg);
      }
      // Top air valve
      const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.4, 8), brass);
      valve.position.set(0.35, 7.8, -0.3);
      group.add(valve);
      // Barnacle clusters
      for (let b = 0; b < 14; b++) {
        const bn = new THREE.Mesh(new THREE.DodecahedronGeometry(0.13 + (b % 3) * 0.05), barnacle);
        const a2 = b * 2.3;
        bn.position.set(Math.sin(a2) * 1.6, 1.6 + (b % 5) * 0.75, Math.cos(a2) * 1.25);
        group.add(bn);
      }
      // Draped seaweed strands
      for (let w = 0; w < 9; w++) {
        const a2 = (w / 9) * Math.PI * 2;
        const len = 2.2 + (w % 3) * 0.9;
        const strand = new THREE.Mesh(new THREE.BoxGeometry(0.16, len, 0.05), weed);
        strand.geometry.translate(0, -len / 2, 0);
        strand.position.set(Math.sin(a2) * 1.7, 5.0, Math.cos(a2) * 1.7);
        strand.userData.sway = w;
        group.add(strand);
        anim.push(strand);
      }
      // Arms: left normal glove, right a dangling rusted anchor-chain hook
      const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 3.2, 8), canvasMat);
      armL.position.set(-2.0, 3.9, 0.5);
      armL.rotation.set(-0.5, 0, 0.35);
      group.add(armL);
      const glove = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 6), canvasMat);
      glove.position.set(-2.45, 2.55, 1.3);
      group.add(glove);
      const chainArm = new THREE.Group();
      chainArm.position.set(2.0, 4.9, 0.4);
      for (let c = 0; c < 6; c++) {
        const link = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.07, 5, 10), rust);
        link.position.y = -c * 0.38;
        link.rotation.y = c % 2 ? Math.PI / 2 : 0;
        chainArm.add(link);
      }
      const hook = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.12, 6, 14, Math.PI * 1.3), rust);
      hook.position.set(0, -2.75, 0.1);
      hook.rotation.z = Math.PI * 0.85;
      chainArm.add(hook);
      chainArm.userData.chain = 1;
      group.add(chainArm);
      anim.push(chainArm);
      addFoam(2.3);
    } else if (kind === "diver") {
      // Abyssal Kraken tentacle spire rising from a glowing foam vortex
      const skin = new THREE.MeshStandardMaterial({ color: 0x0f2a2e, emissive: 0x0a3a40, emissiveIntensity: 0.3, roughness: 0.55, metalness: 0.15, flatShading: true });
      const sucker = new THREE.MeshBasicMaterial({ color: 0xbff8ff });
      const spine = new THREE.Group();
      spine.userData.tentacle = 1;
      let parent: THREE.Object3D = spine;
      const SEG = 11;
      for (let k = 0; k < SEG; k++) {
        const r0 = 1.25 * (1 - k / SEG) + 0.12;
        const r1 = 1.25 * (1 - (k + 1) / SEG) + 0.1;
        const node = new THREE.Group();
        node.position.y = k === 0 ? 0 : 0.85;
        node.userData.seg = k;
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, 0.9, 10), skin);
        seg.position.y = 0.45;
        node.add(seg);
        // Bioluminescent suckers on the inner (front) side
        const sk = new THREE.Mesh(new THREE.CircleGeometry(Math.max(0.09, r0 * 0.38), 10), sucker);
        sk.position.set(0, 0.45, r0 * 0.92 + 0.02);
        node.add(sk);
        if (k % 3 === 1) eyeMeshes.push(sk);
        parent.add(node);
        anim.push(node);
        parent = node;
      }
      spine.position.y = -0.4;
      group.add(spine);
      // Glowing vortex
      const vortexMat = new THREE.MeshBasicMaterial({ color: 0x7fe9ff, transparent: true, opacity: 0.45, side: THREE.DoubleSide });
      const vortex = new THREE.Mesh(new THREE.RingGeometry(0.9, 3.2, 32, 1), vortexMat);
      vortex.rotation.x = -Math.PI / 2;
      vortex.position.y = 0.3;
      vortex.userData.vortex = 1;
      group.add(vortex);
      anim.push(vortex);
      addFoam(3.0);
    } else {
      // Kapal Hantu: weathered 1924 two-mast schooner, torn sails, green storm lantern
      const wood = new THREE.MeshStandardMaterial({ color: 0x2b2118, emissive: 0x0c2414, emissiveIntensity: 0.3, roughness: 0.95, flatShading: true });
      const sailMat = new THREE.MeshStandardMaterial({ color: 0x9fb0a4, emissive: 0x1d3a2a, emissiveIntensity: 0.35, roughness: 1, side: THREE.DoubleSide, transparent: true, opacity: 0.82, flatShading: true });
      const hull = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.4, 7.4), wood);
      hull.position.y = 1.0;
      group.add(hull);
      const bow = new THREE.Mesh(new THREE.CylinderGeometry(0, 1.0, 2.2, 4, 1), wood);
      bow.rotation.x = Math.PI / 2;
      bow.rotation.y = Math.PI / 4;
      bow.scale.set(1, 1, 0.7);
      bow.position.set(0, 1.0, 4.7);
      group.add(bow);
      const bowsprit = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 3.2, 6), wood);
      bowsprit.rotation.x = Math.PI / 2 - 0.3;
      bowsprit.position.set(0, 2.0, 6.2);
      group.add(bowsprit);
      for (const [mz, mh] of [[1.6, 8.2], [-1.9, 7.0]]) {
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, mh, 6), wood);
        mast.position.set(0, 1.5 + mh / 2, mz);
        group.add(mast);
        // Torn gaff sail (irregular quad with holes via split triangles)
        const sg = new THREE.PlaneGeometry(0.01, 1, 1, 4);
        const sp = new THREE.BufferGeometry();
        const v: number[] = [];
        const top = 1.5 + mh - 0.4, bot = 2.2;
        const pts = [[0, bot, 0], [0, top, 0], [0, top - 0.6, -2.8], [0, bot + 0.3, -2.6]];
        v.push(...pts[0], ...pts[1], ...pts[2]);
        v.push(...pts[0], ...pts[2], 0, bot + 1.6, -2.0); // missing a torn bottom corner
        sp.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
        sp.computeVertexNormals();
        sg.dispose();
        const sail = new THREE.Mesh(sp, sailMat);
        sail.position.z = mz;
        sail.userData.sail = mz;
        group.add(sail);
        anim.push(sail);
      }
      // Ghostly green storm lantern at the bow
      const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), eyeMat);
      lantern.position.set(0, 3.0, 4.2);
      group.add(lantern);
      eyeMeshes.push(lantern);
      const cage = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.7, 6, 1, true), new THREE.MeshBasicMaterial({ color: 0x1a140c, wireframe: true }));
      cage.position.copy(lantern.position);
      group.add(cage);
      // Hull portholes glow
      for (const pz of [-2, 0, 2]) for (const sx of [-1.01, 1.01]) {
        const ph = new THREE.Mesh(new THREE.CircleGeometry(0.14, 8), eyeMat);
        ph.position.set(sx, 1.2, pz);
        ph.rotation.y = sx * Math.PI / 2;
        group.add(ph);
      }
      group.userData.ship = 1;
      addFoam(4.0);
    }
    group.userData.anim = anim;

    // Eerie local eye-glow illuminating surrounding water & mist
    const eerieGlow = new THREE.PointLight(eyeColor, 14, 15);
    eerieGlow.position.set(0, kind === "serpent" ? 3.0 : kind === "diver" ? 5.0 : 6.5, kind === "serpent" ? 4.6 : 1.8);
    group.add(eerieGlow);

    // Sleek diegetic 3D Banish Lock-On Ring
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffda85,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(new THREE.RingGeometry(2.35, 2.62, 36), ringMat);
    ringMesh.position.y = kind === "serpent" ? 3.6 : 5.4;
    group.add(ringMesh);

    group.position.set(Math.sin(angle) * distance, 0, -Math.cos(angle) * distance);
    group.lookAt(0, 5.5, 0);
    this.scene.add(group);

    return {
      id,
      kind,
      angle,
      distance,
      speed,
      banishProgress: 0,
      banishTimeSec,
      spawnedAtMs: performance.now(),
      firstSpottedAtMs: null,
      group,
      ringMesh,
      eyeMeshes,
      dissolving: false,
      dissolveAge: 0,
    };
  }

  public removeShadowEntity(entity: ShadowEntity): void {
    this.scene.remove(entity.group);
  }

  public triggerLightning(): void {
    this.lightningFlash = 1.0;
  }

  public triggerShake(amount: number): void {
    this.shakeAmp = Math.max(this.shakeAmp, amount);
  }

  public update(
    dt: number,
    beamAngle: number,
    beamStrength: number,
    stormIntensity: number,
    dawnProgress: number,
    entities: ShadowEntity[],
    beamWidthScale = 1
  ): void {
    this.clockTime += dt;
    const t = this.clockTime;

    this.lanternRig.rotation.y = -beamAngle;

    const swayX = Math.sin(t * 1.1) * (0.01 + stormIntensity * 0.013);
    const swayZ = Math.cos(t * 0.85) * (0.008 + stormIntensity * 0.012);
    const shakeX = this.shakeAmp > 0.001 ? (Math.random() - 0.5) * this.shakeAmp : 0;
    const shakeY = this.shakeAmp > 0.001 ? (Math.random() - 0.5) * this.shakeAmp : 0;
    this.shakeAmp = Math.max(0, this.shakeAmp - dt * 1.6);
    this.camera.rotation.set(-0.22 + swayX + shakeY, shakeX, swayZ);

    this.fresnelDrum.rotation.y = Math.sin(t * 0.7) * 0.05;

    // Volumetric beam intensity & width
    const effBeam = Math.max(0, Math.min(1, beamStrength));
    this.spotLight.intensity = 440 * effBeam;
    this.spotLight.angle = 0.45 * beamWidthScale;
    this.beamInnerMat.uniforms.uOpacity.value = 0.46 * effBeam;
    this.beamOuterMat.uniforms.uOpacity.value = 0.22 * effBeam;
    this.beamInnerMat.uniforms.uTime.value = t;
    this.beamOuterMat.uniforms.uTime.value = t;
    this.beamInner.scale.set(beamWidthScale, 1, beamWidthScale);
    this.beamOuter.scale.set(beamWidthScale, 1, beamWidthScale);

    // Lightning & dawn sky
    if (this.lightningFlash > 0) {
      this.lightningFlash = Math.max(0, this.lightningFlash - dt * 2.8);
    }
    this.lightningLight.intensity = this.lightningFlash * 4.2;
    this.skyMat.uniforms.uFlash.value = this.lightningFlash;
    this.skyMat.uniforms.uDawn.value = dawnProgress;
    this.skyMat.uniforms.uTime.value = t;

    this.ambientLight.intensity = 0.95 + dawnProgress * 0.8 + this.lightningFlash * 0.65;
    this.moonLight.intensity = 1.4 + dawnProgress * 0.5;
    const fogColor = new THREE.Color(0x091726).lerp(new THREE.Color(0x2f2b38), dawnProgress);
    if (this.lightningFlash > 0.1) fogColor.lerp(new THREE.Color(0x5b7c9c), this.lightningFlash * 0.45);
    (this.scene.fog as THREE.FogExp2).color.copy(fogColor);

    // Animate churning ocean waves with dynamic crest foam colors
    const pos = this.oceanGeo.attributes.position as THREE.BufferAttribute;
    const col = this.oceanGeo.attributes.color as THREE.BufferAttribute;
    const waveAmp = 0.78 + stormIntensity * 1.1;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const distSq = x * x + z * z;
      if (distSq < 80) continue;
      const w1 = Math.sin(x * 0.13 + t * (1.75 + stormIntensity * 0.8)) * waveAmp;
      const w2 = Math.cos(z * 0.15 - t * (1.35 + stormIntensity * 0.6)) * waveAmp * 0.72;
      const w3 = Math.sin((x + z) * 0.085 + t * 2.4) * waveAmp * 0.36;
      const h = w1 + w2 + w3;
      pos.setY(i, this.oceanBaseY[i] + h);

      const crest = Math.max(0, Math.min(1, h / (waveAmp * 1.8) + 0.5));
      const foam = crest > 0.72 ? (crest - 0.72) / 0.28 : 0;
      col.setXYZ(
        i,
        0.04 + crest * 0.07 + foam * 0.44,
        0.11 + crest * 0.16 + foam * 0.48,
        0.19 + crest * 0.21 + foam * 0.46
      );
    }
    pos.needsUpdate = true;
    col.needsUpdate = true;
    this.oceanGeo.computeVertexNormals();

    // Foam ring pulse
    const foamScale = 1 + Math.sin(t * 2.2) * 0.06;
    this.foamRing.scale.set(foamScale, foamScale, 1);
    (this.foamRing.material as THREE.MeshBasicMaterial).opacity = 0.24 + Math.sin(t * 2.2) * 0.08;

    // Blinking red buoy
    this.buoyGroup.position.y = 0.45 + Math.sin(t * 2.1) * 0.45;
    this.buoyGroup.rotation.z = Math.sin(t * 1.6) * 0.14;
    const blinkOn = Math.sin(t * 3.1) > 0.35;
    this.buoyLight.intensity = blinkOn ? 24 : 2;
    (this.buoyBulb.material as THREE.MeshBasicMaterial).color.setHex(blinkOn ? 0xff4538 : 0x551410);

    // Drift sea-fog banks
    for (const f of this.fogSprites) {
      const a = f.baseAngle + t * f.speed;
      f.sprite.position.set(
        Math.sin(a) * f.dist,
        f.baseY + Math.sin(t * 0.8 + f.baseAngle) * 0.65,
        -Math.cos(a) * f.dist
      );
    }

    // Slanted 3D rain
    const rainSpeed = 24 + stormIntensity * 14;
    for (let i = 0; i < this.rainPositions.length / 6; i++) {
      const idx = i * 6;
      this.rainPositions[idx] -= dt * 4.5;
      this.rainPositions[idx + 1] -= dt * rainSpeed;
      this.rainPositions[idx + 3] -= dt * 4.5;
      this.rainPositions[idx + 4] -= dt * rainSpeed;
      if (this.rainPositions[idx + 1] < -11) {
        this.resetRaindrop(i, false);
      }
    }
    (this.rainGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;

    // Update entities
    for (const e of entities) {
      const bob = Math.sin(t * 2.6 + e.id) * 0.45;
      const jitter = e.banishProgress > 0.02 && !e.dissolving ? (Math.random() - 0.5) * 0.22 : 0;
      e.group.position.set(
        Math.sin(e.angle) * e.distance + jitter,
        bob,
        -Math.cos(e.angle) * e.distance + jitter
      );
      e.group.lookAt(0, 6.5, 0);
      if (e.group.userData.ship) e.group.rotateY(Math.PI / 2.6);
      if (e.dissolving) e.group.position.y -= e.dissolveAge * 9;
      const parts = (e.group.userData.anim ?? []) as THREE.Object3D[];
      const recoil = e.banishProgress;
      for (const p of parts) {
        const ud = p.userData;
        if (ud.seg !== undefined) {
          const k = ud.seg as number;
          p.rotation.x = Math.sin(t * 1.8 + k * 0.55 + e.id) * 0.13 - recoil * 0.12 + (k > 6 ? 0.08 : 0.03);
          p.rotation.z = Math.cos(t * 1.3 + k * 0.4 + e.id) * 0.09 + jitter * 0.3;
        } else if (ud.sway !== undefined) {
          p.rotation.z = Math.sin(t * 1.6 + (ud.sway as number)) * 0.18;
          p.rotation.x = Math.cos(t * 1.2 + (ud.sway as number)) * 0.12;
        } else if (ud.chain) {
          p.rotation.z = Math.sin(t * 1.9 + e.id) * 0.32;
          p.rotation.x = 0.25 + Math.cos(t * 1.4) * 0.15;
        } else if (ud.vortex) {
          p.rotation.z = t * 2.4;
        } else if (ud.foam !== undefined) {
          const f = 1 + ((t * 0.7 + (ud.foam as number) * 0.5) % 1) * 0.35;
          p.scale.set(f, f, 1);
        } else if (ud.sail !== undefined) {
          p.rotation.y = Math.sin(t * 2.2 + (ud.sail as number)) * 0.06;
        }
      }

      const rMat = e.ringMesh.material as THREE.MeshBasicMaterial;
      if (e.dissolving) {
        const s = 1 + e.dissolveAge * 2.2;
        e.group.scale.set(1 - e.dissolveAge * 0.5, 1 + e.dissolveAge * 0.4, 1 - e.dissolveAge * 0.5);
        rMat.opacity = Math.max(0, 0.9 - e.dissolveAge * 2);
        e.ringMesh.scale.set(s, s, 1);
      } else if (e.banishProgress > 0.01) {
        rMat.opacity = 0.45 + e.banishProgress * 0.55;
        const s = 1.25 - e.banishProgress * 0.42;
        e.ringMesh.scale.set(s, s, 1);
        e.ringMesh.rotation.z = t * 3.5;
      } else {
        rMat.opacity = 0;
      }
    }

    this.renderer.render(this.scene, this.camera);
  }

  public resize(): void {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }
}
