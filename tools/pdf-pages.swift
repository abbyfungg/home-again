import PDFKit
import AppKit
let args = CommandLine.arguments
let doc = PDFDocument(url: URL(fileURLWithPath: args[1]))!
let out = args[2]
print("PAGES", doc.pageCount)
for i in 0..<doc.pageCount {
  let p = doc.page(at: i)!
  print("=== PAGE \(i+1) ===")
  print(p.string ?? "")
  let r = p.bounds(for: .mediaBox)
  let scale = 1400.0 / max(r.width, r.height)
  let img = p.thumbnail(of: NSSize(width: r.width*scale, height: r.height*scale), for: .mediaBox)
  if let t = img.tiffRepresentation, let b = NSBitmapImageRep(data: t), let png = b.representation(using: .png, properties: [:]) {
    try? png.write(to: URL(fileURLWithPath: "\(out)/p\(i+1).png"))
  }
}
