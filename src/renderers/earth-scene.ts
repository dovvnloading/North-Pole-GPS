import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  CITIES,
  WAYPOINTS,
  NORTH_POLE,
  RETURN_TIME,
  deriveMission,
} from "../core/mission";
import type { Position } from "../core/mission";
import { arc, seededRandom, xyz } from "./geography";
import {
  createEarthTextures,
  createPointTexture,
  createSleighTexture,
} from "./textures";
import type { GlobeProps } from "./types";

const vertexShader = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorld;
  void main() {
    vUv = uv;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform sampler2D earthMap;
  uniform sampler2D nightMap;
  uniform vec3 sunDirection;
  uniform float radar;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorld;
  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDirection = normalize(cameraPosition - vWorld);
    float sunlight = dot(normal, sunDirection);
    float day = smoothstep(-0.15, 0.35, sunlight);
    vec3 earth = texture2D(earthMap, vUv).rgb;
    vec3 lights = texture2D(nightMap, vUv).rgb;
    float light = 0.32 + 0.78 * max(0.0, sunlight);
    vec3 color = earth * light;
    color += lights * (1.0 - day) * vec3(1.35, 1.0, 0.75);
    float rim = pow(1.0 - max(dot(normal, viewDirection), 0.0), 3.8);
    color += vec3(0.12, 0.34, 0.48) * rim * 0.38;
    float sea = smoothstep(0.01, 0.08, earth.b - earth.r);
    float specular = pow(max(dot(reflect(-sunDirection, normal), viewDirection), 0.0), 35.0);
    color += vec3(0.24, 0.42, 0.48) * specular * sea * 0.17;
    float luminance = dot(color, vec3(0.3, 0.59, 0.11));
    color = mix(color, luminance * vec3(0.45, 1.35, 1.08), radar);
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function setLinePoints(line: THREE.Line, points: THREE.Vector3[]) {
  const old = line.geometry;
  line.geometry = new THREE.BufferGeometry().setFromPoints(
    points.length > 1 ? points : [new THREE.Vector3(), new THREE.Vector3()],
  );
  old.dispose();
  line.computeLineDistances();
}

function routePoints(stops: Position[], radius = 1.011) {
  const output: THREE.Vector3[] = [];
  for (let i = 1; i < stops.length; i++) {
    const segment = arc(stops[i - 1], stops[i], radius, 18);
    segment.forEach((point, j) => {
      if (i === 1 || j > 0) output.push(new THREE.Vector3(...point));
    });
  }
  return output;
}

/** One scene lifetime. Semantic updates arrive through a ref, never a scene rebuild. */
export function createEarthScene(
  container: HTMLDivElement,
  label: HTMLDivElement,
  getProps: () => GlobeProps,
  onUnavailable: () => void,
) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  if (!context) throw new Error("WebGL2 unavailable");
  const renderer = new THREE.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;
  canvas.setAttribute("role", "img");
  canvas.setAttribute(
    "aria-label",
    "Interactive Earth. Drag to orbit, scroll to zoom, or use arrow keys and plus or minus. Select a city marker to explore.",
  );
  canvas.tabIndex = 0;
  container.append(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(37, 1, 0.1, 60);
  let baseDistance = 3.65;
  camera.position.set(...xyz({ lat: 26, lon: 12 }, baseDistance));
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.enablePan = false;
  controls.rotateSpeed = 0.45;
  controls.zoomSpeed = 0.6;
  controls.minDistance = 1.65;
  controls.maxDistance = 6.5;
  controls.update();

  const textures = createEarthTextures();
  textures.map.anisotropy = Math.min(
    4,
    renderer.capabilities.getMaxAnisotropy(),
  );
  const material = new THREE.ShaderMaterial({
    uniforms: {
      earthMap: { value: textures.map },
      nightMap: { value: textures.night },
      sunDirection: { value: new THREE.Vector3(1, 0.3, 1).normalize() },
      radar: { value: 0 },
    },
    vertexShader,
    fragmentShader,
  });
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), material);
  scene.add(sphere);

  const atmosphereMaterial = new THREE.ShaderMaterial({
    vertexShader: `varying vec3 vNormal; void main() { vNormal = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec3 vNormal; void main() { float glow = pow(max(0.0, 0.67 + dot(normalize(vNormal), vec3(0.0, 0.0, 1.0))), 3.0); gl_FragColor = vec4(0.18, 0.53, 0.75, glow * 0.70); }`,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.045, 64, 40),
    atmosphereMaterial,
  );
  scene.add(atmosphere);

  const pointTexture = createPointTexture();
  const cityGeometry = new THREE.BufferGeometry();
  cityGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      CITIES.flatMap((city) => xyz(city, 1.007)),
      3,
    ),
  );
  const cityMaterial = new THREE.PointsMaterial({
    color: 0xffd59a,
    size: 0.022,
    map: pointTexture,
    transparent: true,
    opacity: 0.76,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  scene.add(new THREE.Points(cityGeometry, cityMaterial));

  const random = seededRandom(128);
  const starPositions: number[] = [];
  for (let i = 0; i < 1100; i++) {
    const u = random() * 2 - 1;
    const theta = random() * Math.PI * 2;
    const radius = 14 + random() * 14;
    starPositions.push(
      Math.sqrt(1 - u * u) * Math.cos(theta) * radius,
      u * radius,
      Math.sqrt(1 - u * u) * Math.sin(theta) * radius,
    );
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(starPositions, 3),
  );
  const starMaterial = new THREE.PointsMaterial({
    color: 0xa8c1cc,
    size: 0.032,
    map: pointTexture,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });
  scene.add(new THREE.Points(starGeometry, starMaterial));

  const future = new THREE.Line(
    new THREE.BufferGeometry(),
    new THREE.LineDashedMaterial({
      color: 0x85b4a9,
      transparent: true,
      opacity: 0.21,
      dashSize: 0.015,
      gapSize: 0.012,
      depthWrite: false,
    }),
  );
  setLinePoints(future, routePoints([NORTH_POLE, ...WAYPOINTS, NORTH_POLE]));
  // The finished route is a prefix of one precomputed buffer. Advancing the
  // mission changes its draw range, never reallocates the entire world trail.
  const completed = new THREE.Line(
    future.geometry.clone(),
    new THREE.LineBasicMaterial({
      color: 0x71e9bc,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
    }),
  );
  completed.geometry.setDrawRange(0, 0);
  const activePositions = new THREE.Float32BufferAttribute(
    new Float32Array(41 * 3),
    3,
  ).setUsage(THREE.DynamicDrawUsage);
  const activeGeometry = new THREE.BufferGeometry().setAttribute(
    "position",
    activePositions,
  );
  activeGeometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1.1);
  const active = new THREE.Line(
    activeGeometry,
    new THREE.LineBasicMaterial({
      color: 0xffd395,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    }),
  );
  scene.add(future, completed, active);

  const sleighTexture = createSleighTexture();
  const sleigh = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: sleighTexture,
      transparent: true,
      depthWrite: false,
      depthTest: true,
    }),
  );
  sleigh.scale.setScalar(0.28);
  sleigh.position.set(...xyz(getProps().mission.position, 1.055));
  scene.add(sleigh);
  const selectedRing = new THREE.Mesh(
    new THREE.RingGeometry(0.014, 0.021, 36),
    new THREE.MeshBasicMaterial({
      color: 0x94f4d0,
      transparent: true,
      opacity: 1,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  selectedRing.visible = false;
  scene.add(selectedRing);

  let disposed = false;
  let frame = 0;
  let width = 1;
  let height = 1;
  let targetDirection: THREE.Vector3 | null = null;
  let targetDistance: number | null = null;
  let lastZoom = Number.NaN;
  let lastSelected = "";
  let lastEpoch = Number.NaN;
  let lastRate = Number.NaN;
  let anchorAt = performance.now();
  let lastResetKey = getProps().resetKey ?? 0;
  let lastCompletedCount = -1;
  let lastActiveEpoch = Number.NaN;
  let pointerStart = { x: 0, y: 0 };
  let previousFrame = 0;
  const worldDirection = new THREE.Vector3();
  const projection = new THREE.Vector3();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const worldUp = new THREE.Vector3(0, 0, 1);

  function resize() {
    const rect = container.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const newBase = 3.65 * Math.max(1, (height / width) * 0.95);
    if (Math.abs(newBase - baseDistance) > 0.01) {
      camera.position.multiplyScalar(newBase / baseDistance);
      baseDistance = newBase;
    }
    renderer.setSize(width, height, false);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();

  function manualControl() {
    targetDirection = null;
    targetDistance = null;
    if (getProps().follow) getProps().onFollowChange(false);
  }
  controls.addEventListener("start", manualControl);

  function pointerDown(event: PointerEvent) {
    pointerStart = { x: event.clientX, y: event.clientY };
  }
  function pointerUp(event: PointerEvent) {
    if (
      Math.hypot(
        event.clientX - pointerStart.x,
        event.clientY - pointerStart.y,
      ) > 5
    )
      return;
    const rect = canvas.getBoundingClientRect();
    pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      (-(event.clientY - rect.top) / rect.height) * 2 + 1,
    );
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObject(sphere)[0];
    if (!hit) return;
    const direction = hit.point.normalize();
    let bestCity = CITIES[0];
    let bestScore = -1;
    for (const city of CITIES) {
      const score = direction.dot(new THREE.Vector3(...xyz(city)));
      if (score > bestScore) {
        bestScore = score;
        bestCity = city;
      }
    }
    if (bestCity && bestScore > 0.997) getProps().onSelectCity(bestCity);
  }
  function keyDown(event: KeyboardEvent) {
    if (
      ![
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        "+",
        "=",
        "-",
        "_",
      ].includes(event.key)
    )
      return;
    event.preventDefault();
    manualControl();
    const spherical = new THREE.Spherical().setFromVector3(camera.position);
    const step = Math.PI / 18;
    if (event.key === "ArrowLeft") spherical.theta -= step;
    if (event.key === "ArrowRight") spherical.theta += step;
    if (event.key === "ArrowUp") spherical.phi -= step;
    if (event.key === "ArrowDown") spherical.phi += step;
    if (event.key === "+" || event.key === "=") spherical.radius *= 0.88;
    if (event.key === "-" || event.key === "_") spherical.radius *= 1.12;
    spherical.radius = THREE.MathUtils.clamp(spherical.radius, 1.65, 6.5);
    spherical.makeSafe();
    camera.position.setFromSpherical(spherical);
    controls.update();
  }
  const contextLost = (event: Event) => {
    event.preventDefault();
    onUnavailable();
  };
  canvas.addEventListener("pointerdown", pointerDown);
  canvas.addEventListener("pointerup", pointerUp);
  canvas.addEventListener("keydown", keyDown);
  canvas.addEventListener("webglcontextlost", contextLost);

  function sampleVisualMission(time: number) {
    const props = getProps();
    const rate = Number.isFinite(props.playbackRate)
      ? Math.max(0, props.playbackRate ?? 0)
      : 0;
    if (props.epoch !== lastEpoch || rate !== lastRate) {
      lastEpoch = props.epoch;
      lastRate = rate;
      anchorAt = time;
      const date = new Date(props.epoch);
      const hours = date.getUTCHours() + date.getUTCMinutes() / 60;
      material.uniforms.sunDirection.value.set(
        ...xyz({ lat: -23.4, lon: 180 - hours * 15 }),
      );
    }
    // UI data remains at one semantic tick/second. Only this small pure renderer
    // snapshot advances between ticks, at the actual selected playback rate.
    // A rate of zero never extrapolates, so pause and arbitrary seeks are exact.
    let visualEpoch = props.epoch + Math.max(0, time - anchorAt) * rate;
    if (props.mission.phase === "flight")
      visualEpoch = Math.min(RETURN_TIME, visualEpoch);
    const mission =
      props.reducedMotion || rate === 0
        ? props.mission
        : deriveMission(visualEpoch);
    sleigh.position.set(...xyz(mission.position, 1.055));
    const completedCount =
      mission.phase === "complete" || mission.phase === "archive"
        ? WAYPOINTS.length + 1
        : mission.visitedCount;
    if (completedCount !== lastCompletedCount) {
      lastCompletedCount = completedCount;
      completed.geometry.setDrawRange(
        0,
        completedCount === 0 ? 0 : 1 + completedCount * 18,
      );
    }
    if (visualEpoch !== lastActiveEpoch && mission.phase === "flight") {
      lastActiveEpoch = visualEpoch;
      const start = mission.previous ?? NORTH_POLE;
      arc(start, mission.position, 1.016, 40).forEach(([x, y, z], index) =>
        activePositions.setXYZ(index, x, y, z),
      );
      activePositions.needsUpdate = true;
    }
    return mission;
  }

  function render(time: number) {
    if (disposed) return;
    frame = requestAnimationFrame(render);
    if (document.hidden) return;
    // A stable 30fps ceiling on small screens protects phones and laptop batteries.
    const minFrame = width < 600 ? 32 : 15;
    if (time - previousFrame < minFrame) return;
    previousFrame = time;
    const props = getProps();
    const visualMission = sampleVisualMission(time);
    controls.enableDamping = !props.reducedMotion;
    material.uniforms.radar.value = props.theme === "radar" ? 1 : 0;
    future.visible = props.showRoute;
    completed.visible = props.showRoute;
    active.visible = props.showRoute && visualMission.phase === "flight";
    const selectedId = props.selectedCity?.id ?? "";
    if (selectedId !== lastSelected) {
      lastSelected = selectedId;
      if (props.selectedCity) {
        targetDirection = new THREE.Vector3(
          ...xyz({
            lat: THREE.MathUtils.clamp(props.selectedCity.lat, -65, 65),
            lon: props.selectedCity.lon,
          }),
        );
        selectedRing.position.set(...xyz(props.selectedCity, 1.013));
        selectedRing.quaternion.setFromUnitVectors(
          worldUp,
          selectedRing.position.clone().normalize(),
        );
      }
      selectedRing.visible = Boolean(props.selectedCity);
    }
    const resetKey = props.resetKey ?? 0;
    if (resetKey !== lastResetKey) {
      lastResetKey = resetKey;
      targetDirection = new THREE.Vector3(...xyz({ lat: 26, lon: 12 }));
      targetDistance = baseDistance;
    }
    if (props.follow) {
      // A resting Santa is still a useful camera destination. Stay just off the
      // exact pole to avoid the orbital camera's polar singularity.
      targetDirection = new THREE.Vector3(
        ...xyz({
          lat: THREE.MathUtils.clamp(visualMission.position.lat, -85, 85),
          lon: visualMission.position.lon,
        }),
      );
    }
    if (props.zoom !== lastZoom) {
      lastZoom = props.zoom;
      targetDistance =
        baseDistance / THREE.MathUtils.clamp(props.zoom, 0.7, 1.65);
    }
    if (targetDirection) {
      const current = camera.position.clone().normalize();
      const turn = new THREE.Quaternion().setFromUnitVectors(
        current,
        targetDirection,
      );
      const step = new THREE.Quaternion().slerp(turn, 0.035);
      const next = props.reducedMotion
        ? targetDirection.clone()
        : current.applyQuaternion(step).normalize();
      const arrived = next.distanceTo(targetDirection) < 0.001;
      camera.position.copy(next.multiplyScalar(camera.position.length()));
      if (!props.follow && arrived) targetDirection = null;
    }
    if (targetDistance !== null) {
      const nextDistance = props.reducedMotion
        ? targetDistance
        : THREE.MathUtils.lerp(camera.position.length(), targetDistance, 0.12);
      camera.position.normalize().multiplyScalar(nextDistance);
      if (Math.abs(nextDistance - targetDistance) < 0.001)
        targetDistance = null;
    }
    controls.update();
    renderer.render(scene, camera);

    projection.copy(sleigh.position).project(camera);
    worldDirection.copy(camera.position).sub(sleigh.position).normalize();
    const visible =
      sleigh.position.clone().normalize().dot(worldDirection) > 0.08 &&
      projection.z < 1;
    label.style.opacity = visible ? "1" : "0";
    label.style.transform = `translate(${(projection.x * 0.5 + 0.5) * width + 28}px, ${(-projection.y * 0.5 + 0.5) * height - 21}px)`;
  }
  frame = requestAnimationFrame(render);

  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    controls.removeEventListener("start", manualControl);
    controls.dispose();
    canvas.removeEventListener("pointerdown", pointerDown);
    canvas.removeEventListener("pointerup", pointerUp);
    canvas.removeEventListener("keydown", keyDown);
    canvas.removeEventListener("webglcontextlost", contextLost);
    scene.traverse((object) => {
      if (
        object instanceof THREE.Mesh ||
        object instanceof THREE.Line ||
        object instanceof THREE.Points
      ) {
        object.geometry.dispose();
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];
        materials.forEach((item) => item.dispose());
      }
    });
    (sleigh.material as THREE.Material).dispose();
    textures.map.dispose();
    textures.night.dispose();
    pointTexture.dispose();
    sleighTexture.dispose();
    renderer.dispose();
    canvas.remove();
  };
}
