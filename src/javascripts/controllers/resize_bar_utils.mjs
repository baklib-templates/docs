export function clampSize(size, minSize, maxSize) {
  if (!Number.isFinite(size) || !Number.isFinite(minSize) || !Number.isFinite(maxSize)) {
    throw new TypeError("Resize sizes must be finite numbers");
  }

  return Math.max(minSize, Math.min(maxSize, Math.round(size)));
}

export function keyboardSize(size, key, minSize, maxSize, step = 10) {
  if (key === "ArrowLeft") return clampSize(size - step, minSize, maxSize);
  if (key === "ArrowRight") return clampSize(size + step, minSize, maxSize);
  return null;
}
