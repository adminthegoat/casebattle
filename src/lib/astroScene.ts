import * as T from "three";
export function astroScene(host: HTMLElement) {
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

  function render() {
    world.updateMatrixWorld(true);
    batches.forEach((b) => b.update());
    renderer.render(scene, camera);
  }
  function dispose() {
    batches.forEach((b) => b.dispose());
    renderer.dispose();
    renderer.domElement.remove();
  }
  return {
    renderer,
    scene,
    camera,
    world,
    group,
    box,
    orb,
    glow,
    cones,
    cat,
    head,
    hand,
    tail,
    feet,
    render,
    dispose,
  };
}
