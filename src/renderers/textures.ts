import { geoEquirectangular, geoPath } from "d3-geo";
import { CanvasTexture, SRGBColorSpace } from "three";
import { CITIES } from "../core/mission";
import { LAND, seededRandom } from "./geography";

function canvas(width: number, height: number) {
  const element = document.createElement("canvas");
  element.width = width;
  element.height = height;
  const context = element.getContext("2d");
  if (!context) throw new Error("Canvas drawing is not supported.");
  return { element, context };
}

export function createEarthTextures() {
  const width = 2048;
  const height = 1024;
  const { element, context } = canvas(width, height);
  const projection = geoEquirectangular()
    .translate([width / 2, height / 2])
    .scale(width / (2 * Math.PI));
  const path = geoPath(projection, context);
  const random = seededRandom();

  const sea = context.createLinearGradient(0, 0, 0, height);
  sea.addColorStop(0, "#294c66");
  sea.addColorStop(0.25, "#183d57");
  sea.addColorStop(0.55, "#153950");
  sea.addColorStop(0.82, "#17374c");
  sea.addColorStop(1, "#476478");
  context.fillStyle = sea;
  context.fillRect(0, 0, width, height);

  // Low-contrast bathymetric-looking texture is artistic, not elevation data.
  for (let i = 0; i < 4400; i++) {
    context.strokeStyle = `rgba(80,151,169,${0.018 + random() * 0.025})`;
    context.lineWidth = 0.6;
    context.beginPath();
    const x = random() * width;
    const y = random() * height;
    context.ellipse(
      x,
      y,
      4 + random() * 45,
      1 + random() * 9,
      random(),
      0,
      Math.PI * 2,
    );
    context.stroke();
  }

  context.save();
  context.beginPath();
  path(LAND);
  context.clip();
  const land = context.createLinearGradient(0, 0, 0, height);
  land.addColorStop(0, "#b2c7c5");
  land.addColorStop(0.11, "#9db9b4");
  land.addColorStop(0.2, "#57796c");
  land.addColorStop(0.31, "#54765f");
  land.addColorStop(0.39, "#a39b70");
  land.addColorStop(0.46, "#738567");
  land.addColorStop(0.54, "#416d5c");
  land.addColorStop(0.63, "#85906c");
  land.addColorStop(0.72, "#688976");
  land.addColorStop(0.84, "#91aead");
  land.addColorStop(1, "#d1d9d0");
  context.fillStyle = land;
  context.fillRect(0, 0, width, height);

  // Authored terrain coloration. Geography is exact to the underlying atlas;
  // the muted relief treatment is decorative and deliberately not a satellite claim.
  for (let i = 0; i < 55000; i++) {
    const shade = random() > 0.5 ? "10,32,31" : "210,224,190";
    context.fillStyle = `rgba(${shade},${0.035 + random() * 0.1})`;
    const size = 1 + random() * 3.5;
    context.fillRect(random() * width, random() * height, size, size * 0.65);
  }
  for (let i = 0; i < 850; i++) {
    const x = random() * width;
    const y = random() * height;
    context.strokeStyle = `rgba(17,53,48,${0.05 + random() * 0.09})`;
    context.lineWidth = 1 + random() * 2;
    context.beginPath();
    context.moveTo(x, y);
    context.bezierCurveTo(x + 20, y - 13, x + 35, y + 14, x + 65, y - 3);
    context.stroke();
  }
  context.restore();
  context.beginPath();
  path(LAND);
  context.strokeStyle = "rgba(136,182,174,.4)";
  context.lineWidth = 1.5;
  context.stroke();

  // A very fine instrument grid lives in the surface, not above all UI.
  context.strokeStyle = "rgba(143,186,199,.11)";
  context.lineWidth = 0.7;
  for (let lon = -180; lon < 180; lon += 15) {
    const x = ((lon + 180) / 360) * width;
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, height);
    context.stroke();
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    const y = ((90 - lat) / 180) * height;
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }

  const lights = canvas(width, height);
  lights.context.fillStyle = "#000";
  lights.context.fillRect(0, 0, width, height);
  CITIES.forEach((city) => {
    const [cx, cy] = projection([city.lon, city.lat]) ?? [0, 0];
    const glow = lights.context.createRadialGradient(cx, cy, 0, cx, cy, 6);
    glow.addColorStop(0, "rgba(255,225,152,.55)");
    glow.addColorStop(0.35, "rgba(244,181,79,.15)");
    glow.addColorStop(1, "rgba(240,170,70,0)");
    lights.context.fillStyle = glow;
    lights.context.fillRect(cx - 6, cy - 6, 12, 12);
    for (let i = 0; i < 20; i++) {
      const x = cx + (random() - 0.5) * 7;
      const y = cy + (random() - 0.5) * 5;
      lights.context.fillStyle = `rgba(255,218,141,${0.2 + random() * 0.8})`;
      lights.context.fillRect(x, y, 0.5 + random(), 0.5 + random());
    }
  });

  const map = new CanvasTexture(element);
  map.colorSpace = SRGBColorSpace;
  const night = new CanvasTexture(lights.element);
  night.colorSpace = SRGBColorSpace;
  return { map, night };
}

export function createPointTexture() {
  const { element, context } = canvas(64, 64);
  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 30);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.12, "rgba(255,255,255,.95)");
  gradient.addColorStop(0.32, "rgba(255,255,255,.35)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 64, 64);
  return new CanvasTexture(element);
}

export function createSleighTexture() {
  const { element, context } = canvas(256, 256);
  const glow = context.createRadialGradient(128, 128, 15, 128, 128, 120);
  glow.addColorStop(0, "rgba(255,209,129,.32)");
  glow.addColorStop(0.5, "rgba(255,209,129,.08)");
  glow.addColorStop(1, "rgba(255,209,129,0)");
  context.fillStyle = glow;
  context.fillRect(0, 0, 256, 256);
  context.strokeStyle = "rgba(250,217,155,.6)";
  context.lineWidth = 2;
  context.beginPath();
  context.arc(128, 128, 77, 0, Math.PI * 2);
  context.stroke();
  context.fillStyle = "#ffe6b6";
  context.strokeStyle = "#ffe6b6";
  context.lineWidth = 6;
  context.lineCap = "round";
  context.lineJoin = "round";
  // Original compact sleigh pictogram: runner, cabin, gift and guiding spark.
  context.beginPath();
  context.moveTo(76, 148);
  context.lineTo(169, 148);
  context.quadraticCurveTo(185, 148, 187, 133);
  context.stroke();
  context.beginPath();
  context.moveTo(84, 120);
  context.lineTo(99, 138);
  context.lineTo(153, 138);
  context.quadraticCurveTo(169, 135, 171, 111);
  context.lineTo(152, 117);
  context.lineTo(116, 117);
  context.lineTo(109, 100);
  context.lineTo(83, 100);
  context.closePath();
  context.fill();
  context.beginPath();
  context.moveTo(103, 138);
  context.lineTo(100, 148);
  context.moveTo(149, 138);
  context.lineTo(153, 148);
  context.stroke();
  context.fillRect(121, 94, 22, 22);
  context.strokeStyle = "#283b40";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(132, 95);
  context.lineTo(132, 114);
  context.stroke();
  context.fillStyle = "#fff9e6";
  context.beginPath();
  context.moveTo(177, 79);
  context.lineTo(180, 88);
  context.lineTo(189, 91);
  context.lineTo(180, 94);
  context.lineTo(177, 103);
  context.lineTo(174, 94);
  context.lineTo(165, 91);
  context.lineTo(174, 88);
  context.closePath();
  context.fill();
  const texture = new CanvasTexture(element);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}
