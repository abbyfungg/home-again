import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers

let url = URL(fileURLWithPath: CommandLine.arguments[1]) as CFURL
let out = CommandLine.arguments[2]
let doc = CGPDFDocument(url)!

func num(_ d: CGPDFDictionaryRef, _ k: String) -> Int { var v: CGPDFInteger = 0; CGPDFDictionaryGetInteger(d, k, &v); return Int(v) }
func name(_ d: CGPDFDictionaryRef, _ k: String) -> String? { var p: UnsafePointer<CChar>? = nil; if CGPDFDictionaryGetName(d, k, &p), let p = p { return String(cString: p) }; return nil }

func savePNG(_ img: CGImage, _ path: String) {
  let dest = CGImageDestinationCreateWithURL(URL(fileURLWithPath: path) as CFURL, UTType.png.identifier as CFString, 1, nil)!
  CGImageDestinationAddImage(dest, img, nil); CGImageDestinationFinalize(dest)
}

func decode(_ s: CGPDFStreamRef) -> (Data, CGPDFDataFormat)? {
  var fmt = CGPDFDataFormat.raw
  guard let d = CGPDFStreamCopyData(s, &fmt) else { return nil }
  return (d as Data, fmt)
}

var count = 0
func handleImage(_ s: CGPDFStreamRef, page: Int, key: String) {
  guard let dict = CGPDFStreamGetDictionary(s) else { return }
  let w = num(dict, "Width"), h = num(dict, "Height"), bpc = num(dict, "BitsPerComponent")
  guard let (data, fmt) = decode(s) else { return }
  var rgb: CGImage?
  if fmt == .jpegEncoded || fmt == .JPEG2000 {
    if let src = CGImageSourceCreateWithData(data as CFData, nil) { rgb = CGImageSourceCreateImageAtIndex(src, 0, nil) }
  } else {
    let comps = bpc == 8 ? data.count / max(1, w*h) : 3
    let cs = comps == 1 ? CGColorSpaceCreateDeviceGray() : CGColorSpaceCreateDeviceRGB()
    if let prov = CGDataProvider(data: data as CFData) {
      rgb = CGImage(width: w, height: h, bitsPerComponent: bpc, bitsPerPixel: bpc*comps, bytesPerRow: w*comps*bpc/8, space: cs, bitmapInfo: CGBitmapInfo(rawValue: 0), provider: prov, decode: nil, shouldInterpolate: false, intent: .defaultIntent)
    }
  }
  guard let base = rgb else { print("skip", page, key); return }
  // smask
  var smaskStream: CGPDFStreamRef? = nil
  var final = base
  if CGPDFDictionaryGetStream(dict, "SMask", &smaskStream), let sm = smaskStream, let (md, _) = decode(sm), let mdict = CGPDFStreamGetDictionary(sm) {
    let mw = num(mdict, "Width"), mh = num(mdict, "Height")
    // draw base into RGBA then apply alpha
    let ctx = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w*4, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
    ctx.draw(base, in: CGRect(x: 0, y: 0, width: w, height: h))
    let px = ctx.data!.bindMemory(to: UInt8.self, capacity: w*h*4)
    let m = [UInt8](md)
    if mw == w && mh == h && m.count >= w*h {
      for i in 0..<(w*h) { let a = Int(m[i]); px[i*4] = UInt8(Int(px[i*4])*a/255); px[i*4+1] = UInt8(Int(px[i*4+1])*a/255); px[i*4+2] = UInt8(Int(px[i*4+2])*a/255); px[i*4+3] = UInt8(a) }
    }
    final = ctx.makeImage()!
  }
  count += 1
  let path = "\(out)/p\(page)_\(key)_\(w)x\(h).png"
  savePNG(final, path); print(path)
}

func scan(_ res: CGPDFDictionaryRef, page: Int, depth: Int) {
  var xo: CGPDFDictionaryRef? = nil
  guard CGPDFDictionaryGetDictionary(res, "XObject", &xo), let x = xo else { return }
  CGPDFDictionaryApplyBlock(x, { key, obj, _ in
    var s: CGPDFStreamRef? = nil
    if CGPDFObjectGetValue(obj, .stream, &s), let s = s, let d = CGPDFStreamGetDictionary(s) {
      let k = String(cString: key)
      if name(d, "Subtype") == "Image" { handleImage(s, page: page, key: k) }
      else if name(d, "Subtype") == "Form", depth < 4 { var r: CGPDFDictionaryRef? = nil; if CGPDFDictionaryGetDictionary(d, "Resources", &r), let r = r { scan(r, page: page, depth: depth+1) } }
    }
    return true
  }, nil)
}

for i in 1...doc.numberOfPages {
  guard let p = doc.page(at: i), let pd = p.dictionary else { continue }
  var res: CGPDFDictionaryRef? = nil
  if CGPDFDictionaryGetDictionary(pd, "Resources", &res), let r = res { scan(r, page: i, depth: 0) }
}
print("images", count)
