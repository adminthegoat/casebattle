import * as T from "three";
import type { Frame } from "@/components/Street";
import { firstLane, visibleCount, finish } from "./road";
const pitch = 3.25;
export function street(
  host: HTMLElement,
  read: () => Frame,
  rail: HTMLElement,
) {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(1.6, devicePixelRatio));
  host.appendChild(renderer.domElement);
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-8, 8, 6, -6, 0.1, 90);
  scene.background = new T.Color(0x243450);
  const sun = new T.DirectionalLight(0xffefd6, 2.1);
  sun.position.set(-5, 12, 6);
  scene.add(sun, new T.HemisphereLight(0xdce9ff, 0xa48abf, 1.8));
  const world = new T.Group();
  function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
    const node = new T.Group();
    node.position.set(x, y, z);
    parent.add(node);
    return node;
  }
  // Group repeated shapes into a single draw call per geometry.
  function batch(geo: T.BufferGeometry, size: number, lit = true) {
    const mat = lit
      ? new T.MeshStandardMaterial({ roughness: 0.55 })
      : new T.MeshBasicMaterial();
    const mesh = new T.InstancedMesh(geo, mat, size);
    mesh.frustumCulled = false;
    scene.add(mesh);
    const nodes: T.Object3D[] = [];
    function add(
      parent: T.Object3D,
      c: number,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
    ) {
      const node = group(parent, x, y, z);
      node.scale.set(w, h, d);
      nodes.push(node);
      mesh.setColorAt(nodes.length - 1, new T.Color(c));
      return node;
    }
    return {
      add,
      update() {
        mesh.count = nodes.length;
        nodes.forEach((v, i) => mesh.setMatrixAt(i, v.matrixWorld));
        mesh.instanceMatrix.needsUpdate = true;
      },
      dispose() {
        mesh.dispose();
        geo.dispose();
        mat.dispose();
      },
    };
  }
  const blocks = batch(new T.BoxGeometry(), 1800),
    balls = batch(new T.SphereGeometry(0.5, 20, 14), 150),
    lights = batch(new T.BoxGeometry(), 700, false),
    cones = batch(new T.ConeGeometry(0.5, 1, 7), 100);
  const box = blocks.add,
    orb = balls.add,
    glow = lights.add,
    batches = [blocks, balls, lights, cones];
  const lanes = Array.from({ length: 11 }, (_, i) => {
    const lane = group(world);
    box(lane, i % 2 ? 0x364057 : 0x313a50, 0, -0.17, 0, pitch, 0.32, 30);
    for (let z = -10; z < 12; z += 1.55)
      box(lane, 0xbbc5d5, 1.6, 0.01, z, 0.067, 0.018, 0.8);
    for (const side of [-1, 1]) {
      const z = side * 6.2;
      box(lane, 0x697388, 0, 0.1, z + side * 2, pitch, 0.22, 4);
      for (let j = 0; j < 4; j++)
        box(
          lane,
          j % 2 ? 0xffb03e : 0xf6e7c7,
          -1.22 + j * 0.81,
          0.15,
          z,
          0.8,
          0.32,
          0.28,
        );
    }
    const height = 2.1 + ((i * 7) % 5) * 0.8;
    box(lane, 0x1d2945, 0, height / 2, -9.6, 3, height, 2.8);
    box(lane, 0x506286, 0, height, -9.6, 3.12, 0.15, 3);
    for (let k = 0; k < height / 0.7 - 1; k++)
      for (let j = -1; j < 2; j++)
        glow(
          lane,
          (k + j + i) % 3 ? 0xffc97e : 0x679acf,
          j * 0.8,
          0.7 + k * 0.7,
          -8.18,
          0.46,
          0.32,
          0.04,
        );
    if (i % 2) {
      box(lane, 0x182439, -1, 1.45, -6.8, 0.12, 2.6, 0.12);
      box(lane, 0x162439, -1, 2.8, -6.36, 0.18, 0.18, 1.05);
      glow(lane, 0xffedb5, -1, 2.7, -6.05, 0.23, 0.09, 0.55);
    } else {
      box(lane, 0x50342e, -1, 0.6, -7, 0.22, 1, 0.22);
      for (let j = 0; j < 3; j++)
        cones.add(
          lane,
          0x247461,
          -1,
          1.2 + j * 0.45,
          -7,
          1.55 - j * 0.25,
          1.5,
          1.55 - j * 0.25,
        );
    }
    const car = group(lane),
      paint = [0x3986fa, 0xe54432, 0xffb124, 0x52cec0, 0x9256d7][i % 5];
    box(car, 0x171c30, 0, 0.028, 0, 1.97, 0.03, 3.5);
    box(car, paint, 0, 0.53, 0, 1.83, 0.66, 3.36);
    box(car, 0x161f34, 0, 0.95, -0.16, 1.58, 0.65, 1.85);
    box(car, paint, 0, 1.28, -0.16, 1.64, 0.12, 1.8);
    box(car, 0x242a34, 0, 0.37, 1.7, 1.72, 0.16, 0.08);
    for (const sign of [-1, 1]) {
      box(car, paint, sign * 0.8, 1, -0.1, 0.07, 0.63, 0.1);
      box(car, paint, sign * 0.97, 0.93, 0.6, 0.22, 0.14, 0.21);
      glow(car, 0xffffcb, sign * 0.58, 0.69, 1.69, 0.44, 0.2, 0.08);
      glow(car, 0xff5739, sign * 0.58, 0.69, -1.69, 0.44, 0.2, 0.08);
      for (const z of [-1.04, 1.04]) {
        orb(car, 0x101324, sign * 0.86, 0.34, z, 0.38, 0.72, 0.72);
        orb(car, 0x9ca8be, sign * 1.03, 0.34, z, 0.07, 0.39, 0.39);
      }
    }
    for (const side of [-1, 1]) {
      box(car, 0x293346, side * 0.75, 0.89, 0.87, 0.09, 0.16, 0.25);
      glow(car, 0xff5221, side * 0.59, 0.52, -1.7, 0.3, 0.06, 0.065);
    }
    box(car, 0x243048, 0, 0.91, 1.1, 0.48, 0.06, 0.88);
    box(car, 0x182439, 0, 0.9, -1.27, 1.68, 0.09, 0.22);
    const gate = group(lane),
      arm = group(gate, -1.29, 1, 0);
    box(gate, 0x182337, -1.29, 0.17, 0, 0.61, 0.32, 0.69);
    box(gate, 0xff9a16, -1.29, 0.67, 0, 0.4, 0.92, 0.44);
    box(gate, 0x283042, -1.29, 1.12, 0, 0.46, 0.18, 0.49);
    glow(gate, 0x65ffb5, -1.29, 1.26, 0, 0.26, 0.14, 0.3);
    for (let j = 0; j < 9; j++)
      box(
        arm,
        j % 2 ? 0xff372e : 0xfff8ee,
        0.15 + 0.3 * j,
        0,
        0,
        0.302,
        0.23,
        0.16,
      );
    orb(arm, 0x39435b, 0, 0, 0.14, 0.3, 0.3, 0.15);
    return { lane, car, gate, arm };
  });
  const start = group(world);
  box(start, 0x69768d, -5, 0.05, 0, 13, 0.25, 18);
  for (let z = -6; z < 7; z++)
    box(start, z % 2 ? 0xeee7d6 : 0xf7a028, 1.46, 0.16, z, 0.31, 0.34, 1);
  for (let i = 0; i < 5; i++)
    box(start, 0xd4d8d9, 0, 0.19, -2 + i, 0.9, 0.03, 0.44);
  const cat = group(world),
    head = group(cat, 0, 1.48),
    hand = group(cat, 0.45, 0.91),
    tail = group(cat, -0.38, 0.6);
  const white = 0xefeef5,
    black = 0x111424;
  orb(cat, white, 0, 0.7, 0, 1.1, 1.14, 0.91);
  box(cat, 0x445470, 0, 0.76, 0.44, 0.36, 0.25, 0.08);
  orb(head, white, 0, 0, 0, 1.72, 1.53, 1.54);
  orb(head, black, 0, 0, 0.33, 1.55, 1.28, 1.2);
  const feet = [-1, 1].map((side) => {
    const ear = cones.add(head, white, side * 0.54, 0.64, 0, 0.64, 0.78, 0.62);
    ear.rotation.z = -side * 0.35;
    cones.add(
      head,
      black,
      side * 0.56,
      0.68,
      0.17,
      0.42,
      0.48,
      0.35,
    ).rotation.z = -side * 0.35;
    const eye = group(head, side * 0.31, 0.07, 0.884);
    glow(eye, 0xffffff, 0, 0, 0, 0.075, 0.36, 0.05);
    glow(eye, 0xffffff, 0, 0, 0, 0.26, 0.08, 0.05);
    orb(head, white, side * 0.045, -0.15, 0.921, 0.105, 0.05, 0.04);
    const foot = group(cat, side * 0.28, 0.23);
    orb(foot, white, 0, 0, 0.05, 0.49, 0.5, 0.65);
    orb(foot, black, 0, -0.12, 0.08, 0.49, 0.26, 0.63);
    return foot;
  });
  for (let i = 0; i < 8; i++)
    orb(
      tail,
      black,
      -0.45 * Math.sin(i * 0.39),
      i * 0.107,
      -i * 0.08,
      0.23,
      0.23,
      0.23,
    );
  orb(cat, white, -0.5, 0.75, 0.19, 0.4, 0.67, 0.43);
  orb(cat, black, -0.5, 0.55, 0.31, 0.37, 0.38, 0.42);
  orb(hand, white, 0.21, 0, 0, 0.62, 0.44, 0.44);
  orb(hand, black, 0.53, 0, 0.08, 0.47, 0.46, 0.47);
  orb(hand, 0xffc4ac, 0.53, -0.01, 0.31, 0.19, 0.16, 0.045);
  const shadow = orb(world, 0x171c2f, 0, 0.04, 0, 1.75, 0.04, 1.12);
  let dirty = true,
    columns = 3;
  function resize() {
    dirty = true;
    const { clientWidth: w, clientHeight: h } = host;
    if (!h || !w) return;
    renderer.setSize(w, h);
    columns = visibleCount(w);
    const span = (columns * pitch) / 2;
    camera.left = -span;
    camera.right = span;
    camera.top = (span * h) / w;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
  }
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  let lastOffset = -1,
    last = -1,
    changed = 0,
    id = 0,
    previous = -1,
    clock = 0,
    initialCar = 0,
    lastColumns = 0;
  const travel = (i: number, time: number) =>
    ((time * (3.7 + (i % 4) * 0.58) + i * 6.71) % 16) - 8;
  function tick(ms: number) {
    id = requestAnimationFrame(tick);
    const { step, hit, moving, reduce, level } = read();
    if (last !== step) {
      initialCar = travel(step % 11, clock);
      changed = ms;
      last = step;
    } else if (!dirty && reduce) return;
    dirty = false;
    clock += Math.min(45, ms - previous) * 0.001 * (0.92 + level * 0.13);
    previous = ms;
    const t = reduce ? 0 : ms * 0.001,
      u = moving && !reduce ? Math.min(1, (ms - changed) / 680) : 1;
    const progress = 0.5 - 0.5 * Math.cos(Math.PI * u),
      x = (step - 1 + progress) * pitch,
      air = Math.sin(progress * Math.PI);
    const crash = hit
      ? Math.max(0, Math.min(1, (ms - changed - 615) / 550))
      : 0;
    const wave = Math.max(0, Math.min(1, Math.sin(t * 1.5) * 1.3));
    cat.position.set(x + crash * 4, 0.12 + air * 0.95 + crash * 6, crash * 4);
    cat.scale.setScalar(hit && (reduce || crash >= 1) ? 0.001 : 1);
    cat.rotation.set(crash * 6, 0.68 + air * 0.45, crash * 5);
    shadow.position.x = x;
    shadow.position.y = step ? 0.04 : 0.22;
    head.rotation.y = -0.12 - wave * 0.73;
    head.position.y = 1.48 + Math.sin(4 * t) * 0.034;
    head.rotation.x = -0.18 - wave * 0.22;
    hand.rotation.z = T.MathUtils.lerp(
      -1 + wave * (2.25 + 0.43 * Math.sin(t * 10)),
      -0.65 + air,
      air,
    );
    tail.rotation.z = Math.sin(t * 3) * 0.25;
    feet.forEach(
      (f, i) =>
        (f.position.z = (i ? 1 : -1) * Math.sin(progress * 2 * Math.PI) * 0.39),
    );
    for (let i = 0; i < lanes.length; i++) {
      const { lane, car, gate, arm } = lanes[i];
      const n = step - 4 + ((i - step + 4 + 110) % 11);
      lane.position.x = n * pitch;
      const dir = n % 2 ? 1 : -1,
        done = n <= step && !(hit && n === step);
      gate.position.set(0, done && n > 0 ? 0 : -20, -dir * 1.84);
      arm.rotation.z = n === step ? (1 - progress) * 1.48 : 0;
      car.position.y =
        n <= 0 || n > finish || (done && !(moving && n === step)) ? -20 : 0;
      car.rotation.y = dir === 1 ? 0 : Math.PI;
      let z = travel(i, clock);
      if (step === n) {
        const elapsed = (ms - changed) / 1000;
        if (hit) {
          // Let any car already leaving the crossing pass before the collision.
          if (initialCar > 0 && initialCar < 6 && elapsed < 0.22)
            z = initialCar + ((8 - initialCar) * elapsed) / 0.22;
          else {
            const delay = initialCar > 0 && initialCar < 6 ? 0.22 : 0;
            const origin = initialCar < 0 ? initialCar : -8;
            z =
              elapsed < 0.615
                ? origin * (1 - (elapsed - delay) / (0.615 - delay))
                : (elapsed - 0.615) * 14;
          }
        } else if (moving) {
          z = initialCar + (initialCar < -2 ? 1.25 : 8 - initialCar) * progress;
        }
      }
      car.position.z = dir * z;
      const approach = T.MathUtils.smoothstep(6 - Math.abs(z), 0, 1.85);
      car.scale.setScalar(
        Math.max(0.001, approach * (done ? 1 - progress : 1)),
      );
    }
    const from = firstLane(Math.max(0, step - 1), columns),
      to = firstLane(step, columns);
    const offset = T.MathUtils.lerp(
      from,
      to,
      reduce || !moving ? 1 : T.MathUtils.smootherstep(ms - changed, 90, 820),
    );
    const cx = (offset + (columns - 1) / 2) * pitch;
    if (columns !== lastColumns || offset !== lastOffset) {
      lastColumns = columns;
      rail.style.transform =
        "translate3d(" + (-offset * 100) / columns + "%,0,0)";
      lastOffset = offset;
    }
    camera.position.set(cx, 6.7, 12);
    camera.lookAt(cx, 1.48, 0);
    world.updateMatrixWorld(true);
    batches.forEach((b) => b.update());
    renderer.render(scene, camera);
  }
  tick(performance.now());
  return () => {
    cancelAnimationFrame(id);
    observer.disconnect();
    batches.forEach((b) => b.dispose());
    renderer.dispose();
    renderer.domElement.remove();
  };
}
