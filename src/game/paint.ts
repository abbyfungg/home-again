/** Colouring helpers for room items. */
const cache = new Map<string, string>()
const hexToRgb = (h: string) => { const n = parseInt(h.replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255] }
const rgbToHex = (r: number, g: number, b: number) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')
const mix = (a: string, b: string, t: number) => { const A = hexToRgb(a), B = hexToRgb(b); return rgbToHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t) }

/** SVGs drawn for the room use three lilac accents; swap them for any colour (keeps light/dark shades). */
export async function accentSvg(src: string, color: string): Promise<string> {
  const key = src + color
  if (cache.has(key)) return cache.get(key)!
  const txt = await (await fetch(src)).text()
  const out = txt.replaceAll('#E6D6F6', color).replaceAll('#CDB6EE', mix(color, '#4A2F25', 0.18)).replaceAll('#F1E8FB', mix(color, '#FFFFFF', 0.55))
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(out)
  cache.set(key, url)
  return url
}

/** Paint-bucket fill on a line drawing (stops at the ink lines). Returns a PNG data URL. */
export async function bucketFill(src: string, fx: number, fy: number, color: string): Promise<string> {
  const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src })
  const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight
  const ctx = c.getContext('2d')!; ctx.drawImage(img, 0, 0)
  const { width: w, height: h } = c
  const d = ctx.getImageData(0, 0, w, h); const px = d.data
  const x0 = Math.floor(fx * w), y0 = Math.floor(fy * h)
  if (x0 < 0 || y0 < 0 || x0 >= w || y0 >= h) return src
  const N = w * h
  const ink = new Uint8Array(N), clear = new Uint8Array(N)
  for (let k = 0; k < N; k++) { const a = px[k * 4 + 3]; if (a < 60) clear[k] = 1; else if (px[k * 4] + px[k * 4 + 1] + px[k * 4 + 2] < 560) ink[k] = 1 }
  // walls = ink thickened by 2px (closes small gaps) + anything within 4px of the transparent outside (the sticker rim)
  const grow = (src: Uint8Array, r: number) => {
    const out = new Uint8Array(N)
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!src[y * w + x]) continue
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < w && ny < h && dx * dx + dy * dy <= r * r) out[ny * w + nx] = 1 }
    }
    return out
  }
  const wall = grow(ink, 2), rim = grow(clear, 4)
  const start = y0 * w + x0
  if (ink[start] || clear[start]) return src
  const blocked = (k: number) => wall[k] || rim[k]
  // if the click landed on a thickened wall, nudge to the nearest open pixel
  let s0 = start
  if (blocked(s0)) { for (let r = 1; r < 6 && blocked(s0); r++) for (const k of [start - r, start + r, start - r * w, start + r * w]) if (k >= 0 && k < N && !blocked(k)) { s0 = k; break } }
  if (blocked(s0)) return src
  const region = new Uint8Array(N); const stack = [s0]
  while (stack.length) {
    const k = stack.pop()!
    if (region[k] || blocked(k)) continue
    region[k] = 1
    const x = k % w
    if (x > 0) stack.push(k - 1); if (x < w - 1) stack.push(k + 1); if (k >= w) stack.push(k - w); if (k < w * (h - 1)) stack.push(k + w)
  }
  // let the colour reach right up to the line (not past it, not into the rim)
  const near = grow(region, 3)
  const [tr, tg, tb] = hexToRgb(color)
  for (let k = 0; k < N; k++) {
    if (!near[k] || ink[k] || clear[k] || (rim[k] && !region[k])) continue
    if (!region[k] && !wall[k]) continue
    px[k * 4] = tr; px[k * 4 + 1] = tg; px[k * 4 + 2] = tb
  }
  ctx.putImageData(d, 0, 0)
  return c.toDataURL('image/png')
}
