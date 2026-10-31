/** Remove only near-white background connected to the canvas edge.
 * Enclosed white details (eyes, paper, clothing) stay opaque.
 */
export function removeWorksheetImageBackground(data: Uint8Array, width: number, height: number): void {
  const size = width * height
  if (data.length !== size * 4) throw new Error('Invalid RGBA dimensions')
  const seen = new Uint8Array(size), queue = new Uint32Array(size)
  let head = 0, tail = 0
  const visit = (pixel: number) => {
    if (seen[pixel]) return
    seen[pixel] = 1
    const i = pixel * 4
    const min = Math.min(data[i], data[i + 1], data[i + 2])
    const max = Math.max(data[i], data[i + 1], data[i + 2])
    if (data[i + 3] === 0 || (min > 228 && max - min < 18)) queue[tail++] = pixel
  }
  for (let x = 0; x < width; x++) { visit(x); visit((height - 1) * width + x) }
  for (let y = 0; y < height; y++) { visit(y * width); visit(y * width + width - 1) }
  while (head < tail) {
    const pixel = queue[head++], i = pixel * 4
    const min = Math.min(data[i], data[i + 1], data[i + 2])
    data[i + 3] = Math.round(data[i + 3] * Math.max(0, Math.min(1, (246 - min) / 18)))
    const x = pixel % width
    if (x > 0) visit(pixel - 1)
    if (x < width - 1) visit(pixel + 1)
    if (pixel >= width) visit(pixel - width)
    if (pixel < size - width) visit(pixel + width)
  }
}
