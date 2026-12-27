import {
  AmbientLight,
  BoxGeometry,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  Path,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Shape,
  SRGBColorSpace,
  TextureLoader,
  WebGLRenderer,
} from "three";

/** Where the flat image sits inside the stage, in CSS pixels. */
export type Slot = { x: number; y: number; width: number; height: number };

export type PaintingScene = {
  /** 0 = turned away in half light, 1 = facing the visitor, fully lit. */
  setProgress: (progress: number) => void;
  /** Pointer position across the stage, -0.5 to 0.5 on each axis. */
  setPointer: (x: number, y: number) => void;
  resize: (stage: { width: number; height: number }, slot: Slot) => void;
  dispose: () => void;
};

const GILT = "#B08D57";
const LINEN = "#A8A39A";
/** Must match the flat fallback's opening angle in ExhibitionScroll. */
export const OPENING_ANGLE = -0.56;

/**
 * One framed canvas, lit from the left. World units are CSS pixels at the
 * painting's surface, so at progress 1 it lands exactly over the flat image
 * it replaces. At full light the shader returns the photograph's own colours
 * untouched. Renders on demand only: nothing runs while nothing moves.
 */
export async function createPaintingScene(canvas: HTMLCanvasElement, src: string): Promise<PaintingScene> {
  const texture = await new TextureLoader().loadAsync(src);
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 1, 10000);
  const ambient = new AmbientLight("#ffffff", 0.5);
  const key = new DirectionalLight("#ffffff", 3);
  const painting = new Group();
  scene.add(ambient, key, painting);

  const surface = new ShaderMaterial({
    uniforms: { map: { value: texture }, light: { value: 0 } },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform sampler2D map;
      uniform float light;
      varying vec2 vUv;
      void main() {
        float edge = light * 1.5 - 0.25;
        float lit = 1.0 - smoothstep(edge - 0.25, edge + 0.25, vUv.x);
        vec3 colour = texture2D(map, vUv).rgb * mix(0.1, 1.0, lit);
        gl_FragColor = vec4(colour, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const linen = new MeshStandardMaterial({ color: LINEN, roughness: 1 });
  const gilt = new MeshStandardMaterial({ color: GILT, roughness: 0.42, metalness: 0.25 });

  let slotHeight = 1;
  let progress = 0;
  let opening = 0;
  let openedAt = 0;
  const pointer = { x: 0, y: 0 };
  const eased = { x: 0, y: 0 };
  let frame = 0;
  let disposed = false;

  function draw(now: number) {
    frame = 0;
    if (disposed) return;

    // The light comes up by itself once, on arrival; scrolling does the rest.
    if (!openedAt) openedAt = now;
    const t = Math.min(1, (now - openedAt) / 1600);
    opening = 1 - Math.pow(1 - t, 3);

    eased.x += (pointer.x - eased.x) * 0.08;
    eased.y += (pointer.y - eased.y) * 0.08;

    const turn = 1 - Math.pow(1 - progress, 2);
    painting.rotation.y = OPENING_ANGLE * (1 - turn) + eased.x * 0.12;
    painting.rotation.x = eased.y * 0.08;
    painting.position.z = -slotHeight * 0.18 * (1 - turn);
    // The surface only reaches full light, and true colour, once it faces you.
    surface.uniforms.light.value = progress >= 1 ? 1 : 0.55 * opening + (1 - 0.55 * opening) * progress;
    ambient.intensity = 0.25 + progress * 0.9;

    renderer.render(scene, camera);

    const settling = Math.abs(pointer.x - eased.x) + Math.abs(pointer.y - eased.y) > 0.002;
    if (t < 1 || settling) invalidate();
  }

  function invalidate() {
    if (!frame && !disposed) frame = requestAnimationFrame(draw);
  }

  function clearPainting() {
    painting.children.forEach((child) => (child as Mesh).geometry.dispose());
    painting.clear();
  }

  return {
    setProgress(value) {
      if (value === progress) return;
      progress = value;
      invalidate();
    },
    setPointer(x, y) {
      pointer.x = x;
      pointer.y = y;
      invalidate();
    },
    resize(stage, slot) {
      renderer.setSize(stage.width, stage.height, false);
      const distance = stage.height * 1.6;
      camera.aspect = stage.width / stage.height;
      camera.fov = (2 * Math.atan(stage.height / 2 / distance) * 180) / Math.PI;
      camera.position.z = distance;
      camera.updateProjectionMatrix();
      key.position.set(-stage.width * 0.6, stage.height * 0.5, distance * 0.6);

      clearPainting();
      const { width: w, height: h } = slot;
      slotHeight = h;
      const depth = h * 0.045;
      const rail = Math.max(9, Math.min(w, h) * 0.028);

      const face = new Mesh(new PlaneGeometry(w, h), surface);
      const body = new Mesh(new BoxGeometry(w, h, depth), linen);
      body.position.z = -depth / 2 - 0.5;

      const outline = new Shape()
        .moveTo(-w / 2 - rail, -h / 2 - rail)
        .lineTo(w / 2 + rail, -h / 2 - rail)
        .lineTo(w / 2 + rail, h / 2 + rail)
        .lineTo(-w / 2 - rail, h / 2 + rail)
        .closePath();
      outline.holes.push(
        new Path()
          .moveTo(-w / 2, -h / 2)
          .lineTo(-w / 2, h / 2)
          .lineTo(w / 2, h / 2)
          .lineTo(w / 2, -h / 2)
          .closePath(),
      );
      const bevel = rail * 0.22;
      const frameMesh = new Mesh(
        new ExtrudeGeometry(outline, {
          depth: depth + rail * 0.4,
          bevelSize: bevel,
          bevelOffset: -bevel,
          bevelThickness: bevel,
          bevelSegments: 3,
        }),
        gilt,
      );
      frameMesh.position.z = -depth;
      painting.add(body, face, frameMesh);
      painting.position.x = slot.x + w / 2 - stage.width / 2;
      painting.position.y = stage.height / 2 - (slot.y + h / 2);
      invalidate();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      clearPainting();
      [surface, linen, gilt].forEach((material) => material.dispose());
      texture.dispose();
      renderer.dispose();
    },
  };
}
