import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers

struct Img { var w: Int; var h: Int; var px: [UInt8] } // RGBA premultiplied
func load(_ p: String) -> Img {
  let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: p) as CFURL, nil)!
  let im = CGImageSourceCreateImageAtIndex(src, 0, nil)!
  let w = im.width, h = im.height
  var px = [UInt8](repeating: 0, count: w*h*4)
  let ctx = CGContext(data: &px, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w*4, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
  ctx.draw(im, in: CGRect(x: 0, y: 0, width: w, height: h))
  return Img(w: w, h: h, px: px)
}
func save(_ i: Img, _ p: String) {
  var px = i.px
  let ctx = CGContext(data: &px, width: i.w, height: i.h, bitsPerComponent: 8, bytesPerRow: i.w*4, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
  let im = ctx.makeImage()!
  let d = CGImageDestinationCreateWithURL(URL(fileURLWithPath: p) as CFURL, UTType.png.identifier as CFString, 1, nil)!
  CGImageDestinationAddImage(d, im, nil); CGImageDestinationFinalize(d)
}
func crop(_ i: Img, _ x: Int, _ y: Int, _ w: Int, _ h: Int) -> Img {
  var o = Img(w: w, h: h, px: [UInt8](repeating: 0, count: w*h*4))
  for yy in 0..<h { for xx in 0..<w { let sx = x+xx, sy = y+yy; if sx < 0 || sy < 0 || sx >= i.w || sy >= i.h { continue }
    for c in 0..<4 { o.px[(yy*w+xx)*4+c] = i.px[(sy*i.w+sx)*4+c] } } }
  return o
}

func finalize(_ i: inout Img, _ out: String) {
  let w = i.w, h = i.h, r = 7
  // ink map, dilated
  var inkm = [Bool](repeating: false, count: w*h)
  for k in 0..<(w*h) { inkm[k] = !(i.px[k*4] > 232 && i.px[k*4+1] > 232 && i.px[k*4+2] > 232) }
  var row = [Bool](repeating: false, count: w*h)
  for y in 0..<h { var last = -100000; for x in 0..<w { if inkm[y*w+x] { last = x }; if x - last <= r { row[y*w+x] = true } }
    last = 100000; for x in stride(from: w-1, through: 0, by: -1) { if inkm[y*w+x] { last = x }; if last - x <= r { row[y*w+x] = true } } }
  var dil = [Bool](repeating: false, count: w*h)
  for x in 0..<w { var last = -100000; for y in 0..<h { if row[y*w+x] { last = y }; if y - last <= r { dil[y*w+x] = true } }
    last = 100000; for y in stride(from: h-1, through: 0, by: -1) { if row[y*w+x] { last = y }; if last - y <= r { dil[y*w+x] = true } } }
  var seen = [Bool](repeating: false, count: w*h); var st: [Int] = []
  for x in 0..<w { st.append(x); st.append((h-1)*w+x) }; for y in 0..<h { st.append(y*w); st.append(y*w+w-1) }
  while let k = st.popLast() { if seen[k] || dil[k] { continue }; seen[k] = true; let x = k % w, y = k / w
    if x > 0 { st.append(k-1) }; if x < w-1 { st.append(k+1) }; if y > 0 { st.append(k-w) }; if y < h-1 { st.append(k+w) } }
  // components of the kept region (8-connected, coarse 3px cells) -> drop tiny fragments
  let md = 3, cw = (w+md-1)/md, ch = (h+md-1)/md
  var cell = [Int](repeating: 0, count: cw*ch)
  for k in 0..<(w*h) where !seen[k] { cell[((k / w)/md)*cw + (k % w)/md] += 1 }
  var lab = [Int](repeating: -1, count: cw*ch); var areas: [Int] = []
  for s0 in 0..<(cw*ch) where cell[s0] > 0 && lab[s0] < 0 { let id = areas.count; var a = 0; var q = [s0]; lab[s0] = id
    while let c = q.popLast() { a += cell[c]; let cx = c % cw, cy = c / cw
      for dy in -1...1 { for dx in -1...1 { let nx = cx+dx, ny = cy+dy; if nx<0||ny<0||nx>=cw||ny>=ch { continue }; let nk = ny*cw+nx; if cell[nk] > 0 && lab[nk] < 0 { lab[nk] = id; q.append(nk) } } } }
    areas.append(a) }
  let big = areas.max() ?? 0
  var minx = w, miny = h, maxx = 0, maxy = 0
  for k in 0..<(w*h) { let l = lab[((k / w)/md)*cw + (k % w)/md]
    if seen[k] || l < 0 || areas[l] < big / 25 { i.px[k*4] = 0; i.px[k*4+1] = 0; i.px[k*4+2] = 0; i.px[k*4+3] = 0 }
    else { let x = k % w, y = k / w; minx = min(minx,x); miny = min(miny,y); maxx = max(maxx,x); maxy = max(maxy,y) } }
  save(crop(i, minx-1, miny-1, maxx-minx+3, maxy-miny+3), out); print(out.split(separator: "/").last!, maxx-minx+3, maxy-miny+3)
}

// "ink" = pixel that is not background: alpha>20 and (if opaque) not near-white
func ink(_ i: Img, _ k: Int, _ mode: String) -> Bool {
  let a = i.px[k*4+3]
  if a < 25 { return false }
  if mode == "alpha" { return true }
  let r = Int(i.px[k*4]), g = Int(i.px[k*4+1]), b = Int(i.px[k*4+2])
  return !(r > 238 && g > 238 && b > 238)
}
let args = CommandLine.arguments
let cmd = args[1]
if cmd == "stats" {
  for p in args[2...] {
    let i = load(p); var opaque = 0, transp = 0, minx = i.w, miny = i.h, maxx = 0, maxy = 0
    for y in 0..<i.h { for x in 0..<i.w { let k = y*i.w+x; let a = i.px[k*4+3]; if a > 250 { opaque += 1 } else if a < 5 { transp += 1 }
      if ink(i, k, "white") { minx = min(minx,x); miny = min(miny,y); maxx = max(maxx,x); maxy = max(maxy,y) } } }
    print((p as NSString).lastPathComponent, "\(i.w)x\(i.h)", "opaque%", opaque*100/(i.w*i.h), "transp%", transp*100/(i.w*i.h), "inkbbox", minx, miny, maxx-minx+1, maxy-miny+1)
  }
} else if cmd == "crop" { // crop in x y w h out
  let i = load(args[2]); save(crop(i, Int(args[3])!, Int(args[4])!, Int(args[5])!, Int(args[6])!), args[7])
} else if cmd == "trim" { // trim in out pad mode
  let i = load(args[2]); let pad = Int(args[4])!; let mode = args[5]
  var minx = i.w, miny = i.h, maxx = 0, maxy = 0
  for y in 0..<i.h { for x in 0..<i.w { if ink(i, y*i.w+x, mode) { minx = min(minx,x); miny = min(miny,y); maxx = max(maxx,x); maxy = max(maxy,y) } } }
  save(crop(i, minx-pad, miny-pad, maxx-minx+1+2*pad, maxy-miny+1+2*pad), args[3]); print(minx-pad, miny-pad, maxx-minx+1+2*pad, maxy-miny+1+2*pad, i.w, i.h)
} else if cmd == "comps" { // comps in mode mergeDist minArea  -> prints bboxes
  let i = load(args[2]); let mode = args[3]; let md = Int(args[4])!; let minA = Int(args[5])!
  // downsample grid of cells size md for merging
  let cw = (i.w + md - 1)/md, ch = (i.h + md - 1)/md
  var cell = [Bool](repeating: false, count: cw*ch)
  for y in 0..<i.h { for x in 0..<i.w { if ink(i, y*i.w+x, mode) { cell[(y/md)*cw + x/md] = true } } }
  var lab = [Int](repeating: -1, count: cw*ch); var boxes: [(Int,Int,Int,Int,Int)] = []
  for s in 0..<(cw*ch) where cell[s] && lab[s] < 0 {
    var st = [s]; lab[s] = boxes.count; var x0 = cw, y0 = ch, x1 = 0, y1 = 0, n = 0
    while let c = st.popLast() { n += 1; let cx = c % cw, cy = c / cw; x0 = min(x0,cx); y0 = min(y0,cy); x1 = max(x1,cx); y1 = max(y1,cy)
      for dy in -1...1 { for dx in -1...1 { let nx = cx+dx, ny = cy+dy; if nx<0||ny<0||nx>=cw||ny>=ch { continue }; let nk = ny*cw+nx; if cell[nk] && lab[nk] < 0 { lab[nk] = boxes.count; st.append(nk) } } } }
    boxes.append((x0*md, y0*md, (x1-x0+1)*md, (y1-y0+1)*md, n))
  }
  for (k,b) in boxes.enumerated() where b.2*b.3 >= minA { print(k, b.0, b.1, b.2, b.3) }
} else if cmd == "unwhite" { // unwhite in out : flood-fill near-white from borders -> transparent (keeps interior white)
  var i = load(args[2]); let w = i.w, h = i.h
  func isBg(_ k: Int) -> Bool { let a = i.px[k*4+3]; if a < 25 { return true }; return i.px[k*4] > 232 && i.px[k*4+1] > 232 && i.px[k*4+2] > 232 }
  var seen = [Bool](repeating: false, count: w*h); var st: [Int] = []
  for x in 0..<w { st.append(x); st.append((h-1)*w+x) }; for y in 0..<h { st.append(y*w); st.append(y*w+w-1) }
  while let k = st.popLast() { if seen[k] || !isBg(k) { continue }; seen[k] = true; let x = k % w, y = k / w
    if x > 0 { st.append(k-1) }; if x < w-1 { st.append(k+1) }; if y > 0 { st.append(k-w) }; if y < h-1 { st.append(k+w) } }
  for k in 0..<(w*h) where seen[k] { i.px[k*4] = 0; i.px[k*4+1] = 0; i.px[k*4+2] = 0; i.px[k*4+3] = 0 }
  save(i, args[3])
} else if cmd == "scale" { // scale in out maxSide
  let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: args[2]) as CFURL, nil)!
  let opts: [CFString: Any] = [kCGImageSourceCreateThumbnailFromImageAlways: true, kCGImageSourceThumbnailMaxPixelSize: Int(args[4])!, kCGImageSourceCreateThumbnailWithTransform: true]
  let im = CGImageSourceCreateThumbnailAtIndex(src, 0, opts as CFDictionary)!
  let d = CGImageDestinationCreateWithURL(URL(fileURLWithPath: args[3]) as CFURL, UTType.png.identifier as CFString, 1, nil)!
  CGImageDestinationAddImage(d, im, nil); CGImageDestinationFinalize(d)
}
if cmd == "montage" { // montage out cell cols files...
  let out = args[2]; let cell = Int(args[3])!; let cols = Int(args[4])!; let files = Array(args[5...])
  let rows = (files.count + cols - 1) / cols
  let W = cols*cell, H = rows*cell
  let ctx = CGContext(data: nil, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W*4, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
  ctx.setFillColor(CGColor(red: 0.93, green: 0.93, blue: 0.9, alpha: 1)); ctx.fill(CGRect(x: 0, y: 0, width: W, height: H))
  for (k, f) in files.enumerated() {
    let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: f) as CFURL, nil)!; let im = CGImageSourceCreateImageAtIndex(src, 0, nil)!
    let c = k % cols, r = k / cols; let s = min(Double(cell-16)/Double(im.width), Double(cell-16)/Double(im.height))
    let w = Double(im.width)*s, h = Double(im.height)*s
    let x = Double(c*cell) + (Double(cell)-w)/2, y = Double(H - (r+1)*cell) + (Double(cell)-h)/2
    ctx.setStrokeColor(CGColor(red: 0.6, green: 0.6, blue: 0.6, alpha: 1)); ctx.stroke(CGRect(x: c*cell, y: H-(r+1)*cell, width: cell, height: cell))
    ctx.draw(im, in: CGRect(x: x, y: y, width: w, height: h))
    // index dots: draw k as small bars top-left (tens as big, units as small)
    ctx.setFillColor(CGColor(red: 0.9, green: 0.2, blue: 0.2, alpha: 1))
    for t in 0..<(k/10) { ctx.fill(CGRect(x: c*cell+4+t*10, y: H-r*cell-14, width: 8, height: 10)) }
    for u in 0..<(k%10) { ctx.fill(CGRect(x: c*cell+4+u*6, y: H-r*cell-26, width: 4, height: 8)) }
  }
  let im = ctx.makeImage()!; let d = CGImageDestinationCreateWithURL(URL(fileURLWithPath: out) as CFURL, UTType.png.identifier as CFString, 1, nil)!
  CGImageDestinationAddImage(d, im, nil); CGImageDestinationFinalize(d)
}
if cmd == "grid" { // grid in out step maxside : draws grid lines every step px (source coords) then scales
  var i = load(args[2]); let step = Int(args[4])!
  for y in 0..<i.h { for x in 0..<i.w where x % step == 0 || y % step == 0 { let k = (y*i.w+x)*4; i.px[k] = 255; i.px[k+1] = 0; i.px[k+2] = 120; i.px[k+3] = 255 } }
  for y in 0..<i.h { for x in 0..<i.w where (x % (step*5) < 3) || (y % (step*5) < 3) { let k = (y*i.w+x)*4; i.px[k] = 0; i.px[k+1] = 90; i.px[k+2] = 255; i.px[k+3] = 255 } }
  save(i, args[3] + ".tmp.png")
  let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: args[3] + ".tmp.png") as CFURL, nil)!
  let opts: [CFString: Any] = [kCGImageSourceCreateThumbnailFromImageAlways: true, kCGImageSourceThumbnailMaxPixelSize: Int(args[5])!]
  let im = CGImageSourceCreateThumbnailAtIndex(src, 0, opts as CFDictionary)!
  let d = CGImageDestinationCreateWithURL(URL(fileURLWithPath: args[3]) as CFURL, UTType.png.identifier as CFString, 1, nil)!
  CGImageDestinationAddImage(d, im, nil); CGImageDestinationFinalize(d)
}
if cmd == "rectcut" { // rectcut in x0 y0 x1 y1 out  : keep components (md=3) whose bbox is >=55% inside rect; exterior white -> transparent
  var i = load(args[2]); let rx0 = Int(args[3])!, ry0 = Int(args[4])!, rx1 = Int(args[5])!, ry1 = Int(args[6])!
  let w = i.w, h = i.h, md = 3
  let cw = (w + md - 1)/md, ch = (h + md - 1)/md
  var cell = [Bool](repeating: false, count: cw*ch)
  for y in 0..<h { for x in 0..<w { if ink(i, y*w+x, "white") { cell[(y/md)*cw + x/md] = true } } }
  var lab = [Int](repeating: -1, count: cw*ch); var keep: [Bool] = []
  for s in 0..<(cw*ch) where cell[s] && lab[s] < 0 {
    let id = keep.count; var st = [s]; lab[s] = id; var x0 = cw, y0 = ch, x1 = 0, y1 = 0
    while let c = st.popLast() { let cx = c % cw, cy = c / cw; x0 = min(x0,cx); y0 = min(y0,cy); x1 = max(x1,cx); y1 = max(y1,cy)
      for dy in -1...1 { for dx in -1...1 { let nx = cx+dx, ny = cy+dy; if nx<0||ny<0||nx>=cw||ny>=ch { continue }; let nk = ny*cw+nx; if cell[nk] && lab[nk] < 0 { lab[nk] = id; st.append(nk) } } } }
    let bx0 = x0*md, by0 = y0*md, bx1 = (x1+1)*md, by1 = (y1+1)*md
    let ix = max(0, min(bx1, rx1) - max(bx0, rx0)), iy = max(0, min(by1, ry1) - max(by0, ry0))
    let area = max(1, (bx1-bx0)*(by1-by0))
    keep.append(Double(ix*iy) / Double(area) >= 0.55)
  }
  // build output: pixels of kept comps (and enclosed white inside them) ; others white
  for y in 0..<h { for x in 0..<w { let k = y*w+x; let l = lab[(y/md)*cw + x/md]
    let inRect = x >= rx0 && x < rx1 && y >= ry0 && y < ry1
    if !inRect || (l >= 0 && !keep[l] && ink(i, k, "white")) { i.px[k*4] = 255; i.px[k*4+1] = 255; i.px[k*4+2] = 255; i.px[k*4+3] = 255 } } }
  finalize(&i, args[7])
}
if cmd == "polycut" { // polycut in out x,y x,y ... (keeps ink inside polygon; exterior white -> transparent)
  var i = load(args[2]); let w = i.w, h = i.h
  let pts = args[4...].map { s -> (Double, Double) in let p = s.split(separator: ","); return (Double(p[0])!, Double(p[1])!) }
  func inside(_ x: Double, _ y: Double) -> Bool { var c = false; var j = pts.count - 1
    for k in 0..<pts.count { let (xi, yi) = pts[k], (xj, yj) = pts[j]; if ((yi > y) != (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi) { c = !c }; j = k }; return c }
  for y in 0..<h { for x in 0..<w where !inside(Double(x), Double(y)) { let k = (y*w+x)*4; i.px[k] = 255; i.px[k+1] = 255; i.px[k+2] = 255; i.px[k+3] = 255 } }
  finalize(&i, args[3])
}
func isInkRaw(_ i: Img, _ k: Int) -> Bool { return !(i.px[k*4] > 200 && i.px[k*4+1] > 200 && i.px[k*4+2] > 200) }
func dilate(_ m: [Bool], _ w: Int, _ h: Int, _ r: Int) -> [Bool] {
  var row = [Bool](repeating: false, count: w*h)
  for y in 0..<h { var last = -100000; for x in 0..<w { if m[y*w+x] { last = x }; if x - last <= r { row[y*w+x] = true } }
    last = 100000; for x in stride(from: w-1, through: 0, by: -1) { if m[y*w+x] { last = x }; if last - x <= r { row[y*w+x] = true } } }
  var o = [Bool](repeating: false, count: w*h)
  for x in 0..<w { var last = -100000; for y in 0..<h { if row[y*w+x] { last = y }; if y - last <= r { o[y*w+x] = true } }
    last = 100000; for y in stride(from: h-1, through: 0, by: -1) { if row[y*w+x] { last = y }; if last - y <= r { o[y*w+x] = true } } }
  return o
}
func maskImg(_ m: [Bool], _ w: Int, _ h: Int) -> Img { var o = Img(w: w, h: h, px: [UInt8](repeating: 0, count: w*h*4)); for k in 0..<(w*h) where m[k] { o.px[k*4] = 255; o.px[k*4+1] = 255; o.px[k*4+2] = 255; o.px[k*4+3] = 255 }; return o }
func flood(_ wall: [Bool], _ w: Int, _ h: Int, _ seeds: [Int]) -> [Bool] {
  var seen = [Bool](repeating: false, count: w*h); var st = seeds
  while let k = st.popLast() { if seen[k] || wall[k] { continue }; seen[k] = true; let x = k % w, y = k / w
    if x > 0 { st.append(k-1) }; if x < w-1 { st.append(k+1) }; if y > 0 { st.append(k-w) }; if y < h-1 { st.append(k+w) } }
  return seen
}
func pts(_ a: ArraySlice<String>) -> [(Int, Int)] { a.map { s in let p = s.split(separator: ","); return (Int(p[0])!, Int(p[1])!) } }
if cmd == "line" { // line in out
  var i = load(args[2])
  for k in 0..<(i.w*i.h) { let lum = (Int(i.px[k*4]) + Int(i.px[k*4+1]) + Int(i.px[k*4+2])) / 3; let a = max(0, min(255, (235 - lum) * 255 / 175))
    // premultiplied dark brown #3E2A22
    i.px[k*4] = UInt8(62*a/255); i.px[k*4+1] = UInt8(42*a/255); i.px[k*4+2] = UInt8(34*a/255); i.px[k*4+3] = UInt8(a) }
  save(i, args[3])
} else if cmd == "sil" { // sil in out r
  let i = load(args[2]); let w = i.w, h = i.h; let r = Int(args[4])!
  var ink = [Bool](repeating: false, count: w*h); for k in 0..<(w*h) { ink[k] = isInkRaw(i, k) }
  let wall = dilate(ink, w, h, r)
  var seeds: [Int] = []; for x in 0..<w { seeds.append(x); seeds.append((h-1)*w+x) }; for y in 0..<h { seeds.append(y*w); seeds.append(y*w+w-1) }
  let ext = flood(wall, w, h, seeds)
  // inside = not exterior; then erode back by r-2 so fill sits under the line, not past it
  var outside = ext; outside = dilate(outside, w, h, max(0, r-3))
  save(maskImg(outside.map { !$0 }, w, h), args[3])
} else if cmd == "seed" { // seed in out grow x,y ...
  let i = load(args[2]); let w = i.w, h = i.h; let g = Int(args[4])!
  var ink = [Bool](repeating: false, count: w*h); for k in 0..<(w*h) { ink[k] = isInkRaw(i, k) }
  let f = flood(ink, w, h, pts(args[5...]).map { $0.1*w + $0.0 })
  save(maskImg(dilate(f, w, h, g), w, h), args[3])
} else if cmd == "polymask" { // polymask silIn out poly ; polys separated by "|"
  var i = load(args[2]); let w = i.w, h = i.h
  var polys: [[(Double, Double)]] = [[]]
  for a in args[4...] { if a == "|" { polys.append([]) } else { let p = a.split(separator: ","); polys[polys.count-1].append((Double(p[0])!, Double(p[1])!)) } }
  func inside(_ P: [(Double, Double)], _ x: Double, _ y: Double) -> Bool { var c = false; var j = P.count - 1
    for k in 0..<P.count { let (xi, yi) = P[k], (xj, yj) = P[j]; if ((yi > y) != (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi) { c = !c }; j = k }; return c }
  for y in 0..<h { for x in 0..<w { if !polys.contains(where: { inside($0, Double(x), Double(y)) }) { let k = (y*w+x)*4; i.px[k] = 0; i.px[k+1] = 0; i.px[k+2] = 0; i.px[k+3] = 0 } } }
  save(i, args[3])
}
if cmd == "fillwhite" { // fillwhite in out x0 y0 x1 y1 [...]
  var i = load(args[2]); var a = Array(args[4...]).map { Int($0)! }
  while a.count >= 4 { let x0 = a[0], y0 = a[1], x1 = a[2], y1 = a[3]; a.removeFirst(4)
    for y in max(0,y0)..<min(i.h,y1) { for x in max(0,x0)..<min(i.w,x1) { let k = (y*i.w+x)*4; i.px[k] = 255; i.px[k+1] = 255; i.px[k+2] = 255; i.px[k+3] = 255 } } }
  save(i, args[3])
} else if cmd == "jpeg" { // jpeg in out maxside quality
  let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: args[2]) as CFURL, nil)!
  let opts: [CFString: Any] = [kCGImageSourceCreateThumbnailFromImageAlways: true, kCGImageSourceThumbnailMaxPixelSize: Int(args[4])!]
  let im = CGImageSourceCreateThumbnailAtIndex(src, 0, opts as CFDictionary)!
  let d = CGImageDestinationCreateWithURL(URL(fileURLWithPath: args[3]) as CFURL, UTType.jpeg.identifier as CFString, 1, nil)!
  CGImageDestinationAddImage(d, im, [kCGImageDestinationLossyCompressionQuality: Double(args[5])!] as CFDictionary); CGImageDestinationFinalize(d)
}
