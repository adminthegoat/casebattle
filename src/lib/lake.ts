import * as T from "three";
import { astroScene } from "./astroScene";
import { fish, LakeState, pressure, rods } from "./fishing";

export function lake(host: HTMLElement, read: () => LakeState) {
  const {
    renderer,
    camera,
    world,
    scene,
    box,
    group,
    orb,
    glow,
    cones,
    cat,
    head,
    tail,
    hand,
    render,
    dispose,
  } = astroScene(host);
  scene.background = new T.Color(0xffb990);
  const sun = new T.Mesh(
    new T.SphereGeometry(0.85, 32, 20),
    new T.MeshBasicMaterial({ color: 0xffefac }),
  );
  sun.position.set(2.15, 0.94, -5.4);
  scene.add(sun);
  box(world, 0x137f9d, 0, -0.38, 3, 25, 0.72, 19);
  for (let j = 0; j < 17; j++) {
    const x = j * 0.92 - 7.5,
      h = 0.35 + Math.abs(Math.sin(j * 1.85)) * 0.8 + (x < 0 ? 0.38 : 0);
    cones.add(world, 0x595c92, x, 0.23, -6.6, 3.8, h * 1.8, 3.1);
    if (Math.abs(x - 2) > 1.5)
      cones.add(world, 0x374974, x, 0, -5.8, 2.3, h * 1.4, 2.2);
  }
  for (const side of [-1, 1]) {
    orb(world, 0x224c61, side * 5.3, 0.02, -3.65, 5, 0.65, 2.3);
    for (let i = 0; i < 7; i++) {
      const x = side * (3.12 + i * 0.56),
        z = -3.9 + (i % 3) * 0.34;
      box(world, 0x463648, x, 0.49, z, 0.12, 0.85, 0.12);
      for (let j = 0; j < 3; j++)
        cones.add(
          world,
          j === 2 ? 0x317b74 : 0x155464,
          x,
          0.98 + j * 0.37 + i * 0.08,
          z,
          1 - j * 0.2,
          1.2 + i * 0.12,
          1 - j * 0.2,
        );
    }
  }
  const reflections = Array.from({ length: 94 }, (_, i) => {
    const z = -5.05 + ((i * 3.123) % 10),
      x = i < 26 ? 2.15 + Math.sin(i * 12.3) * 0.49 : ((i * 7.33) % 12) - 6;
    return {
      x,
      node: glow(
        world,
        i < 26 ? 0xffdc93 : i % 3 ? 0x54b1c4 : 0x92e5df,
        x,
        0,
        z,
        0.18 + (i % 6) * 0.094,
        0.012,
        0.036 + (i % 4) * 0.018,
      ),
    };
  });
  for (let j = 0; j < 12; j++) {
    const x = -0.85 - j * 0.51;
    box(world, j % 2 ? 0xb56844 : 0xce8052, x, 0.32, 0.2, 0.493, 0.19, 2.48);
    for (const z of [-0.84, 1.22])
      orb(world, 0x423743, x, 0.425, z, 0.07, 0.03, 0.07);
  }
  for (const x of [-3.5, -0.94])
    for (const z of [-0.94, 1.33]) {
      box(world, 0x57382f, x, 0.17, z, 0.26, 1.4, 0.26);
      box(world, 0xffb675, x, 0.77, z, 0.3, 0.12, 0.3);
      for (let i = 0; i < 2; i++)
        box(world, 0xe6be82, x, 0.52 + i * 0.09, z, 0.28, 0.055, 0.28);
    }
  box(world, 0x333547, -3.5, 1.12, -0.94, 0.36, 0.57, 0.36);
  glow(world, 0xffdf85, -3.5, 1.12, -0.94, 0.39, 0.4, 0.39);
  cones.add(world, 0x332f4a, -3.5, 1.51, -0.94, 0.72, 0.31, 0.72);
  cat.position.set(-2.05, 0.45, 0.23);
  cat.rotation.y = 0.47;
  head.rotation.x = -0.15;
  const bob = group(world);
  orb(bob, 0xff4030, 0, 0.09, 0, 0.28, 0.38, 0.28);
  orb(bob, 0xffffff, 0, 0.035, 0, 0.29, 0.15, 0.29);
  box(bob, 0xff5930, 0, 0.35, 0, 0.05, 0.27, 0.05);
  const rod = group(world),
    grip = group(hand, 0.5, 0, 0.18);
  box(rod, 0x31273b, 0, 1.23, 0, 0.052, 3.26, 0.052);
  const handles = rods.map((r) =>
    box(rod, r.color, 0, 0.12, 0, 0.115, 0.97, 0.115),
  );
  orb(rod, 0x222836, 0, 0.3, 0.11, 0.29, 0.29, 0.13);
  for (let i = 0; i < 4; i++)
    box(rod, 0xffcf81, 0, 0.82 + 0.66 * i, 0, 0.066, 0.093, 0.066);
  const tip = group(rod, 0, 2.86, 0);
  const line = new T.Line(
    new T.BufferGeometry().setAttribute(
      "position",
      new T.BufferAttribute(new Float32Array(33 * 3), 3),
    ),
    new T.LineBasicMaterial({
      color: 0xf0ffff,
      transparent: true,
      opacity: 0.8,
    }),
  );
  line.frustumCulled = false;
  scene.add(line);
  const rings = [0, 1, 2].map(() => {
    const r = new T.Mesh(
      new T.RingGeometry(0.92, 1, 48),
      new T.MeshBasicMaterial({
        color: 0xc1fffb,
        transparent: true,
        side: T.DoubleSide,
      }),
    );
    r.rotation.x = -Math.PI / 2;
    scene.add(r);
    return r;
  });
  const shadow = group(world);
  orb(shadow, 0x12647f, 0, 0, 0, 0.91, 0.027, 0.36);
  const fin = group(shadow, 0.41, 0, 0);
  for (const side of [-1, 1])
    orb(fin, 0x12647f, 0.08, 0, side * 0.07, 0.3, 0.024, 0.13).rotation.y =
      -side * 0.6;
  const catches = fish.map((f, i) => {
    const body = group(world);
    if (f.kind === "sock") {
      box(body, f.color, 0, 0.05, 0, 0.43, 0.82, 0.24);
      box(body, 0xffeee0, 0, 0.42, 0, 0.48, 0.15, 0.28);
      box(body, 0x523d86, 0, 0.25, 0, 0.44, 0.07, 0.26);
      orb(body, f.color, -0.13, -0.3, 0, 0.75, 0.36, 0.31);
      orb(body, 0xffeee0, -0.41, -0.31, 0, 0.24, 0.29, 0.29);
      return body;
    }
    if (f.kind === "can") {
      box(body, f.color, 0, 0, 0, 0.53, 0.77, 0.48);
      box(body, 0x3e847d, 0, 0, 0, 0.55, 0.46, 0.51);
      orb(body, 0xf1da94, 0, 0, 0.26, 0.29, 0.29, 0.04);
      for (const y of [-0.39, 0.39])
        box(body, 0xeceff5, 0, y, 0, 0.56, 0.06, 0.52);
      box(body, 0x435265, 0, 0.42, 0.06, 0.18, 0.03, 0.22);
      return body;
    }
    if (f.kind === "gift") {
      box(body, 0x516bea, 0, 0, 0, 0.87, 0.76, 0.69);
      box(body, 0x8bafff, 0, 0.29, 0, 0.97, 0.2, 0.8);
      box(body, 0xffb93f, 0, 0, 0, 0.17, 0.81, 0.84);
      for (const side of [-1, 1])
        orb(body, 0xffc650, side * 0.17, 0.48, 0, 0.42, 0.19, 0.24).rotation.z =
          side * 0.43;
      return body;
    }
    if (f.kind === "puffer") {
      orb(body, f.color, 0, 0, 0, 0.94, 0.9, 0.85);
      orb(body, 0xffedb9, 0, -0.12, 0.06, 0.86, 0.7, 0.78);
      for (let j = 0; j < 12; j++) {
        const angle = (j * Math.PI) / 6;
        cones.add(
          body,
          0xd68627,
          -Math.sin(angle) * 0.46,
          Math.cos(angle) * 0.46,
          0,
          0.13,
          0.24,
          0.14,
        ).rotation.z = angle;
      }
      for (const side of [-1, 1]) {
        orb(body, 0xffffff, side * 0.19, 0.09, 0.39, 0.2, 0.22, 0.08);
        orb(body, 0x131e2d, side * 0.19, 0.1, 0.433, 0.115, 0.14, 0.045);
      }
      orb(body, 0xce7039, 0, -0.07, 0.46, 0.17, 0.11, 0.055);
      return body;
    }
    if (i === 8 || i === 4)
      for (let j = -1; j <= 1; j++)
        orb(
          body,
          i === 8 ? 0xfff5d9 : 0x255c4c,
          j * 0.22,
          0.04,
          0,
          0.104,
          0.55 - Math.abs(j) * 0.09,
          0.5 - Math.abs(j) * 0.03,
        );
    if (i === 5 || i === 3)
      orb(body, f.color, -0.39, -0.03, 0, 0.78, 0.32, 0.34);
    if (i === 1 || i === 7)
      for (let j = 0; j < 4; j++)
        orb(body, 0x244260, j * 0.105 - 0.14, 0.11, 0.208, 0.055, 0.052, 0.035);

    orb(body, f.color, 0, 0, 0, 1.05, 0.59, 0.46);
    orb(body, 0xffdfa1, -0.02, -0.13, 0.02, 0.81, 0.34, 0.41);
    cones.add(body, f.color, 0.58, 0, 0, 0.55, 0.49, 0.26).rotation.z =
      Math.PI / 2;
    cones.add(body, f.color, 0.09, 0.26, 0, 0.33, 0.35, 0.14).rotation.z =
      -0.45;
    orb(body, 0x182534, -0.29, 0.09, 0.19, 0.113, 0.113, 0.08);
    return body;
  });
  const start = new T.Vector3();
  let dirty = true;
  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    const span = Math.max(4.18, (2.48 * w) / h);
    camera.left = -span;
    camera.right = span;
    camera.top = (span * h) / w;
    camera.bottom = -camera.top;
    camera.position.set(0, 5.85, 13);
    camera.lookAt(0, 1.36, 0);
    camera.updateProjectionMatrix();
    dirty = true;
  }
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  let id = 0,
    last = "";
  function tick(ms: number) {
    id = requestAnimationFrame(tick);
    const { cast, outcome, ended, reduce, rod: rodIndex } = read(),
      now = Date.now();
    const fighting = !!cast?.fight && !outcome;
    const stress = fighting ? pressure(cast!, now) / 100 : 0;
    const pull =
      fighting && !reduce
        ? Math.max(0, 1 - (now - cast!.fight!.last) / 360)
        : 0;
    const biting = !!cast && !outcome && !fighting && now >= cast.bite,
      won = outcome === "caught",
      key =
        String(cast?.start) +
        outcome +
        biting +
        rodIndex +
        cast?.fight?.progress;
    if (reduce && !dirty && key === last) return;
    dirty = false;
    last = key;
    handles.forEach((h, i) => (h.scale.x = i === rodIndex ? 0.115 : 0.001));
    const t = reduce ? 0 : ms / 1000,
      age = cast ? (now - cast.start) / 1000 : 0;
    const flight = cast
      ? reduce
        ? 1
        : T.MathUtils.smoothstep(age, 0, 0.92)
      : 0;
    const lift = ended
      ? reduce
        ? 1
        : T.MathUtils.smoothstep(now - ended, 0, 720)
      : 0;
    const retract = outcome === "miss" ? lift : 0;
    const raised = won ? lift : retract * (1 - retract);
    const splash = biting ? Math.sin(t * 22) : 0;
    cat.position.y = 0.45 + Math.sin(t * 2) * 0.024;
    head.rotation.y = 0.24 + Math.sin(t * 0.96) * 0.22 - lift * 0.5;
    hand.rotation.z =
      0.08 + Math.sin(t * 2) * 0.07 + raised * 0.7 + stress * 0.5 + pull * 0.16;
    tail.rotation.z = Math.sin(t * 2.6) * 0.22;
    grip.getWorldPosition(rod.position);
    rod.rotation.z =
      -1.06 +
      0.1 * Math.sin(t * 1.9) +
      0.99 * Math.sin(Math.PI * flight) +
      raised * 0.59 +
      stress * 0.36 +
      pull * 0.11;
    rod.scale.y = [0.95, 1.02, 1.08][rodIndex];
    tip.getWorldPosition(start);
    const distance = cast?.fight?.progress ?? 0;
    const reel = distance / 100;
    const x =
        0.98 +
        1.35 * flight -
        ((won ? 1.58 : 1.35) * lift + reel * 1.58 * (1 - lift)) +
        (fighting ? 0.2 * Math.sin(t * 5) : 0),
      z = 0.88 + 0.2 * flight + (fighting ? 0.4 * Math.sin(t * 4) : 0);
    bob.position.set(
      x,
      cast
        ? 0.09 +
            Math.sin(t * 4) * 0.047 +
            1.85 * Math.sin(Math.PI * flight) +
            raised * 1.98 +
            retract * 0.23 +
            (biting ? -0.38 + splash * 0.13 : 0)
        : 0.32,
      z,
    );
    bob.rotation.z = 0.12 * Math.sin(4 * t) + splash * 0.35;
    const nearby =
      cast && !outcome
        ? T.MathUtils.smoothstep(now - cast.bite, -950, -140)
        : 0;
    shadow.position.set(x + 0.24 + (1 - nearby) * 1.6, 0.021, z + 0.18);
    shadow.scale.setScalar(nearby);
    shadow.rotation.y = Math.sin(t * 3) * 0.6;
    fin.rotation.y = Math.sin(t * 12) * 0.61;
    const attr = line.geometry.getAttribute("position");
    for (let j = 0; j <= 32; j++) {
      const k = j / 32;
      attr.setXYZ(
        j,
        T.MathUtils.lerp(start.x, x, k),
        T.MathUtils.lerp(start.y, bob.position.y + 0.41, k) -
          Math.sin(k * Math.PI) *
            (fighting
              ? 0.44 * (1 - stress)
              : 0.11 + 0.4 * Math.sin(flight * Math.PI)),
        T.MathUtils.lerp(start.z, z, k),
      );
    }
    attr.needsUpdate = true;
    line.material.color.set(stress > 0.76 ? 0xff6040 : 0xf0ffff);
    line.material.opacity = 0.8 - 2.7 * retract * (1 - retract);
    rings.forEach((r, i) => {
      const p = (t * (biting || fighting ? 1.6 : 0.52) + i / 3) % 1;
      r.position.set(x, 0.055, z);
      r.scale.setScalar(0.14 + p * (biting || fighting ? 1.23 : 0.73));
      r.material.opacity = cast && !outcome && flight === 1 ? (1 - p) * 0.8 : 0;
    });
    catches.forEach((model, i) => {
      model.scale.setScalar(won && cast?.species === i ? lift * 1.16 : 0.001);
      model.position.set(x + 0.18, bob.position.y - 0.56, z);
      model.rotation.z = fish[i].kind
        ? Math.sin(t * 3) * 0.16
        : -1.05 + Math.sin(t * 7) * 0.22;
    });
    reflections.forEach(({ node, x }, i) => {
      node.position.x = x + 0.19 * Math.sin(i + t);
      node.scale.x = 0.31 + 0.23 * Math.sin(t * 1.7 + i);
    });
    render();
  }
  tick(performance.now());
  return () => {
    cancelAnimationFrame(id);
    observer.disconnect();
    for (const o of [line, sun, ...rings]) {
      o.geometry.dispose();
      o.material.dispose();
    }
    dispose();
  };
}
