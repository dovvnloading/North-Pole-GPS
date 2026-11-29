/**
 * Fit a unit sphere to the actual CSS viewport, including its perspective
 * silhouette. The smaller available dimension wins; user zoom is applied later.
 */
export function fitGlobeDistance(
  width: number,
  height: number,
  verticalFov = 37,
) {
  const w = Math.max(1, width);
  const h = Math.max(1, height);
  const mobile = w < 600;
  const horizontalMargin = mobile ? Math.min(16, w * 0.08) : 0;
  const diameter = Math.max(
    1,
    Math.min(h * (mobile ? 0.9 : 0.85), w - horizontalMargin * 2),
  );
  const halfFov = (verticalFov * Math.PI) / 360;
  const silhouetteTangent = (diameter / h) * Math.tan(halfFov);
  return Math.sqrt(1 + 1 / (silhouetteTangent * silhouetteTangent));
}
