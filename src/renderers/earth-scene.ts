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
import { arc, xyz } from "./geography";
import {
  createEarthTextures,
  createPointTexture,
  createSleighTexture,
} from "./textures";
import type { GlobeProps } from "./types";
import { fitGlobeDistance } from "./camera-fit";
import {
  distanceForZoom,
  MAX_MAP_ZOOM,
  MIN_MAP_ZOOM,
  zoomForDistance,
} from "./zoom";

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
  uniform vec3 studioLight;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorld;
  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDirection = normalize(cameraPosition - vWorld);
    float light = 0.65 + 0.35 * max(0.0, dot(normal, studioLight));
    vec3 earth = texture2D(earthMap, vUv).rgb;
    // Soft window light on a matte painted toy; no specular shine or neon rim.
    float edge = smoothstep(0.0, 0.65, max(dot(normal, viewDirection), 0.0));
    vec3 color = earth * light * (0.91 + 0.09 * edge) * vec3(1.025, 1.0, 0.955);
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
  renderer.toneMapping = THREE.NoToneMapping;
  canvas.setAttribute("role", "img");
  canvas.setAttribute(
    "aria-label",
    "Santa's Christmas globe. Drag to turn the world, scroll to get closer, or use arrow keys and plus or minus. Choose a little city dot to explore.",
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
      studioLight: { value: new THREE.Vector3(1, 0.6, 1).normalize() },
    },
    vertexShader,
    fragmentShader,
  });
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), material);
  scene.add(sphere);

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
    color: 0xffffff,
    size: 0.016,
    map: pointTexture,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });
  scene.add(new THREE.Points(cityGeometry, cityMaterial));

  const future = new THREE.Line(
    new THREE.BufferGeometry(),
    new THREE.LineDashedMaterial({
      color: 0x9b7a51,
      transparent: true,
      opacity: 0.3,
      dashSize: 0.007,
      gapSize: 0.02,
      depthWrite: false,
    }),
  );
  setLinePoints(future, routePoints([NORTH_POLE, ...WAYPOINTS, NORTH_POLE]));
  // The finished route is a prefix of one precomputed buffer. Advancing the
  // mission changes its draw range, never reallocates the entire world trail.
  const completed = new THREE.Line(
    future.geometry.clone(),
    new THREE.LineDashedMaterial({
      color: 0xb34c3d,
      transparent: true,
      opacity: 0.72,
      dashSize: 0.011,
      gapSize: 0.015,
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
      color: 0xa94336,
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
  sleigh.scale.setScalar(0.34);
  sleigh.position.set(...xyz(getProps().mission.position, 1.055));
  scene.add(sleigh);
  const selectedRing = new THREE.Mesh(
    new THREE.RingGeometry(0.014, 0.021, 36),
    new THREE.MeshBasicMaterial({
      color: 0xb34838,
      transparent: true,
      opacity: 1,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  selectedRing.visible = false;
  scene.add(selectedRing);

  let disposed = false;
  let frame: number | null = null;
  let inViewport = typeof IntersectionObserver === "undefined";
  let width = 1;
  let height = 1;
  let canvasOffsetTop = 0;
  let canvasOffsetLeft = 0;
  let targetDirection: THREE.Vector3 | null = null;
  let targetDistance: number | null = null;
  let lastZoom = Number.NaN;
  let reportedZoom: number | null = null;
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
    canvasOffsetTop = container.offsetTop;
    canvasOffsetLeft = container.offsetLeft;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const newBase = fitGlobeDistance(width, height, camera.fov);
    if (Math.abs(newBase - baseDistance) > 0.001) {
      const ratio = newBase / baseDistance;
      camera.position.multiplyScalar(ratio);
      // A responsive resize can arrive during button-zoom/reset easing. Scale
      // that destination too, so an old desktop radius cannot undo the new fit.
      if (targetDistance !== null) targetDistance *= ratio;
      baseDistance = newBase;
    }
    controls.minDistance = distanceForZoom(baseDistance, MAX_MAP_ZOOM);
    controls.maxDistance = distanceForZoom(baseDistance, MIN_MAP_ZOOM);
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

  function reportManualZoom() {
    const value = Number(
      zoomForDistance(baseDistance, camera.position.length()).toFixed(4),
    );
    if (Math.abs(value - getProps().zoom) < 0.0001) return;
    // Acknowledge this value when React publishes it; the camera is already in
    // place, so it must not start another programmatic zoom animation.
    reportedZoom = value;
    getProps().onZoomChange(value);
  }
  controls.addEventListener("end", reportManualZoom);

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
    spherical.radius = THREE.MathUtils.clamp(
      spherical.radius,
      controls.minDistance,
      controls.maxDistance,
    );
    spherical.makeSafe();
    camera.position.setFromSpherical(spherical);
    controls.update();
    reportManualZoom();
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

  function syncAnimation() {
    if (disposed) return;
    if (!inViewport || document.hidden) {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      return;
    }
    if (frame === null) {
      // Resume from the latest semantic snapshot, without extrapolating an
      // old animation anchor across a hidden tab or an offscreen atlas.
      lastEpoch = Number.NaN;
      previousFrame = 0;
      frame = requestAnimationFrame(render);
    }
  }

  function render(time: number) {
    frame = null;
    if (disposed || !inViewport || document.hidden) return;
    frame = requestAnimationFrame(render);
    // A stable 30fps ceiling on small screens protects phones and laptop batteries.
    const minFrame = width < 600 ? 32 : 15;
    if (time - previousFrame < minFrame) return;
    previousFrame = time;
    const props = getProps();
    const visualMission = sampleVisualMission(time);
    controls.enableDamping = !props.reducedMotion;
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
      if (reportedZoom === null || Math.abs(props.zoom - reportedZoom) > 0.0001)
        targetDistance = distanceForZoom(baseDistance, props.zoom);
      reportedZoom = null;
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
    const studioDirection = camera.position.clone().normalize();
    const cameraRight = new THREE.Vector3()
      .crossVectors(camera.up, studioDirection)
      .normalize();
    studioDirection
      .addScaledVector(cameraRight, -0.55)
      .addScaledVector(camera.up, 0.6)
      .normalize();
    material.uniforms.studioLight.value.copy(studioDirection);
    renderer.render(scene, camera);

    projection.copy(sleigh.position).project(camera);
    worldDirection.copy(camera.position).sub(sleigh.position).normalize();
    const visible =
      sleigh.position.clone().normalize().dot(worldDirection) > 0.08 &&
      projection.z < 1;
    label.style.opacity = visible ? "1" : "0";
    label.style.transform = `translate(${canvasOffsetLeft + Math.min(width - 175, Math.max(8, (projection.x * 0.5 + 0.5) * width + 32))}px, ${canvasOffsetTop + Math.max(8, (-projection.y * 0.5 + 0.5) * height - 24)}px)`;
  }
  // The globe can sit below a long illustrated welcome. Suspend its entire
  // frame loop while offscreen, then draw again as soon as it is visible.
  const visibilityObserver =
    typeof IntersectionObserver === "undefined"
      ? null
      : new IntersectionObserver(([entry]) => {
          inViewport = entry.isIntersecting;
          syncAnimation();
        });
  visibilityObserver?.observe(container);
  document.addEventListener("visibilitychange", syncAnimation);
  syncAnimation();

  return () => {
    disposed = true;
    if (frame !== null) cancelAnimationFrame(frame);
    visibilityObserver?.disconnect();
    document.removeEventListener("visibilitychange", syncAnimation);
    observer.disconnect();
    controls.removeEventListener("start", manualControl);
    controls.removeEventListener("end", reportManualZoom);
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
    pointTexture.dispose();
    sleighTexture.dispose();
    renderer.dispose();
    canvas.remove();
  };
}
