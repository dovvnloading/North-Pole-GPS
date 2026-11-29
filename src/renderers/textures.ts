import { geoEquirectangular, geoPath } from "d3-geo";
import { CanvasTexture, SRGBColorSpace } from "three";
import { LAND, seededRandom } from "./geography";

function canvas(width: number, height: number) {
  const element = document.createElement("canvas");
  element.width = width;
  element.height = height;
  const context = element.getContext("2d");
  if (!context) throw new Error("Canvas drawing is not supported.");
  return { element, context };
}

/** An original painted atlas surface, deliberately unlike satellite imagery. */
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
  sea.addColorStop(0, "#eee9d5");
  sea.addColorStop(0.15, "#c4d8d4");
  sea.addColorStop(0.45, "#a9cac8");
  sea.addColorStop(0.7, "#b6d0cb");
  sea.addColorStop(1, "#e3e3ce");
  context.fillStyle = sea;
  context.fillRect(0, 0, width, height);

  // Small, irregular brush marks soften the oceans into painted paper.
  context.lineCap = "round";
  for (let i = 0; i < 1900; i++) {
    const x = random() * width;
    const y = random() * height;
    context.strokeStyle = `rgba(247,242,222,${0.06 + random() * 0.09})`;
    context.lineWidth = 1 + random() * 1.5;
    context.beginPath();
    context.moveTo(x, y);
    context.quadraticCurveTo(x + 8, y - 2, x + 16 + random() * 12, y);
    context.stroke();
  }

  // A cream shore is the edge of a paper cutout, rather than an illuminated rim.
  context.beginPath();
  path(LAND);
  context.strokeStyle = "#f0e6c9";
  context.lineWidth = 6;
  context.stroke();
  context.save();
  context.beginPath();
  path(LAND);
  context.clip();
  const land = context.createLinearGradient(0, 0, 0, height);
  land.addColorStop(0, "#e8e6ca");
  land.addColorStop(0.16, "#b2bda0");
  land.addColorStop(0.25, "#789a79");
  land.addColorStop(0.36, "#8fa77e");
  land.addColorStop(0.41, "#c4b682");
  land.addColorStop(0.5, "#8ea079");
  land.addColorStop(0.59, "#759775");
  land.addColorStop(0.71, "#a4b08a");
  land.addColorStop(0.83, "#b9c1a3");
  land.addColorStop(1, "#eee9d5");
  context.fillStyle = land;
  context.fillRect(0, 0, width, height);

  for (let i = 0; i < 150; i++) {
    context.fillStyle =
      i % 2 === 0 ? "rgba(53,100,70,.045)" : "rgba(246,235,192,.065)";
    context.beginPath();
    context.ellipse(
      random() * width,
      random() * height,
      15 + random() * 85,
      8 + random() * 30,
      random() * 3,
      0,
      Math.PI * 2,
    );
    context.fill();
  }

  // Tiny firs are illustrations, not a map of actual vegetation.
  const forests = [
    [-120, 56],
    [-110, 58],
    [-100, 54],
    [-80, 52],
    [-65, 48],
    [12, 61],
    [24, 57],
    [42, 58],
    [60, 58],
    [84, 57],
    [105, 58],
    [127, 55],
    [-70, -37],
    [151, -30],
    [29, -7],
    [-65, -8],
  ];
  for (const [lon, lat] of forests) {
    const point = projection([lon, lat]);
    if (!point) continue;
    for (let i = 0; i < 3; i++) {
      const x = point[0] + i * 12 - 11;
      const y = point[1] + (i % 2) * 5;
      context.strokeStyle = "rgba(69,91,57,.45)";
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(x, y + 4);
      context.lineTo(x, y + 12);
      context.stroke();
      context.fillStyle = "rgba(46,93,64,.46)";
      context.beginPath();
      context.moveTo(x, y - 15);
      context.lineTo(x - 8, y + 6);
      context.lineTo(x + 8, y + 6);
      context.closePath();
      context.fill();
      context.fillStyle = "rgba(236,236,207,.45)";
      context.beginPath();
      context.moveTo(x, y - 15);
      context.lineTo(x - 4, y - 4);
      context.lineTo(x + 4, y - 4);
      context.closePath();
      context.fill();
    }
  }
  context.restore();
  context.beginPath();
  path(LAND);
  context.lineWidth = 1.1;
  context.strokeStyle = "rgba(67,102,76,.4)";
  context.stroke();

  // Fine, deterministic fibres give the sphere the finish of a painted toy.
  for (let i = 0; i < 33000; i++) {
    context.fillStyle =
      random() > 0.5 ? "rgba(255,249,228,.07)" : "rgba(56,72,51,.035)";
    context.fillRect(
      random() * width,
      random() * height,
      1 + random() * 2.5,
      0.8 + random(),
    );
  }

  context.font = "italic 24px Georgia, serif";
  context.textAlign = "center";
  context.fillStyle = "rgba(67,106,104,.55)";
  const oceanNames: [string, number, number][] = [
    ["Pacific Ocean", -137, 0],
    ["Atlantic Ocean", -33, 22],
    ["Indian Ocean", 77, -23],
  ];
  for (const [name, lon, lat] of oceanNames) {
    const point = projection([lon, lat]);
    if (point) context.fillText(name, point[0], point[1]);
  }

  const map = new CanvasTexture(element);
  map.colorSpace = SRGBColorSpace;
  return { map };
}

export function createPointTexture() {
  const { element, context } = canvas(64, 64);
  context.fillStyle = "#fff5df";
  context.beginPath();
  context.arc(32, 32, 24, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#89664d";
  context.beginPath();
  context.arc(32, 32, 13, 0, Math.PI * 2);
  context.fill();
  const texture = new CanvasTexture(element);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** Original paper-sticker illustration of Santa in a cranberry-red sleigh. */
export function createSleighTexture() {
  const { element, context } = canvas(256, 256);
  context.shadowColor = "rgba(87,65,39,.22)";
  context.shadowBlur = 12;
  context.shadowOffsetY = 6;
  context.fillStyle = "#fff8e6";
  context.beginPath();
  context.arc(128, 128, 85, 0, Math.PI * 2);
  context.fill();
  context.shadowColor = "transparent";
  context.strokeStyle = "#dcc8a5";
  context.lineWidth = 2;
  context.stroke();
  context.lineCap = "round";
  context.lineJoin = "round";

  context.strokeStyle = "#b78c48";
  context.lineWidth = 7;
  context.beginPath();
  context.moveTo(67, 165);
  context.lineTo(174, 165);
  context.quadraticCurveTo(194, 165, 194, 149);
  context.stroke();
  context.beginPath();
  context.moveTo(94, 145);
  context.lineTo(88, 165);
  context.moveTo(155, 146);
  context.lineTo(162, 165);
  context.stroke();

  // Santa's coat, smiling face, soft beard and hat.
  context.fillStyle = "#b54435";
  context.beginPath();
  context.ellipse(117, 117, 26, 28, -0.12, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#edbd91";
  context.beginPath();
  context.arc(119, 85, 16, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#fff5de";
  context.beginPath();
  context.moveTo(102, 88);
  context.quadraticCurveTo(119, 130, 136, 88);
  context.quadraticCurveTo(119, 98, 102, 88);
  context.fill();
  context.fillStyle = "#b54435";
  context.beginPath();
  context.moveTo(100, 77);
  context.quadraticCurveTo(111, 45, 141, 61);
  context.lineTo(130, 78);
  context.closePath();
  context.fill();
  context.strokeStyle = "#fff5de";
  context.lineWidth = 8;
  context.beginPath();
  context.moveTo(101, 78);
  context.quadraticCurveTo(117, 72, 132, 78);
  context.stroke();
  context.beginPath();
  context.arc(142, 62, 6, 0, Math.PI * 2);
  context.fillStyle = "#fff5de";
  context.fill();
  context.fillStyle = "#4b4637";
  context.beginPath();
  context.arc(116, 84, 1.4, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.arc(126, 84, 1.4, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#dc9679";
  context.beginPath();
  context.arc(121, 90, 3, 0, Math.PI * 2);
  context.fill();

  // A gift tucked behind the curved sleigh body.
  context.fillStyle = "#7d996d";
  context.fillRect(145, 105, 27, 29);
  context.fillStyle = "#e8c580";
  context.fillRect(156, 105, 5, 29);
  context.fillRect(145, 115, 27, 5);
  context.strokeStyle = "#d7b674";
  context.lineWidth = 3;
  context.beginPath();
  context.ellipse(152, 104, 7, 4, 0.6, 0, Math.PI * 2);
  context.ellipse(164, 103, 7, 4, -0.6, 0, Math.PI * 2);
  context.stroke();
  context.fillStyle = "#bd4d3b";
  context.beginPath();
  context.moveTo(72, 123);
  context.quadraticCurveTo(78, 147, 99, 149);
  context.lineTo(157, 149);
  context.quadraticCurveTo(179, 147, 181, 117);
  context.lineTo(168, 123);
  context.lineTo(99, 127);
  context.lineTo(89, 113);
  context.lineTo(71, 113);
  context.closePath();
  context.fill();
  context.strokeStyle = "#e1b86e";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(91, 136);
  context.quadraticCurveTo(128, 144, 165, 135);
  context.stroke();

  const texture = new CanvasTexture(element);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}
