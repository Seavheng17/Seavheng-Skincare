// Sets white-background product photos on the Sbek studio backdrop (macOS only).
// Build: swiftc -O scripts/product-backdrop.swift -o /tmp/backdrop
// Use:   /tmp/backdrop product-photos/white src/assets/products [id ...]
// The pack itself is not recolored. Only the white around it changes.
import AppKit
import Vision

let top = [0.957, 0.937, 0.906], bottom = [0.890, 0.851, 0.796]   // #F4EFE7 -> #E3D9CB
let flat: Set = ["phka-sla-powder", "bare-blush-powder", "cosrx-pimple-patch"] // seen from above: no floor shadow
let clear: [String: Float] = ["phka-lip-oil": 0.25, "anua-heartleaf-toner": 0.8]       // see-through packs let the backdrop in

// Hand-traced outlines (% of the photo) for sources whose own edge is rough. Sides are measured from the
// photo and smoothed; `bottom` is the curved base, right to left. Everything outside becomes backdrop.
let traced: [String: (top: Double, corner: Double, bottom: [(Double, Double)])] = [
  "skin1004-sun-serum": (12.6, 15, [(63.6, 84.7), (63.0, 85.4), (61.8, 85.9), (59.5, 86.35), (56, 86.7), (52, 86.88), (48, 86.86), (44, 86.62), (40.5, 86.2), (38.4, 85.75), (37.2, 85.2), (36.6, 84.5)]),
]

let W = 1280, H = 1600, cs = CGColorSpace(name: CGColorSpace.sRGB)!
func blur(_ v: [Float], _ r: Int) -> [Float] {
  var a = v, b = v
  for _ in 0..<2 {
    for y in 0..<H { var s: Float = 0; for x in -r...r { s += a[y*W + min(W-1, max(0, x))] }
      for x in 0..<W { b[y*W+x] = s / Float(2*r+1); s += a[y*W + min(W-1, x+r+1)] - a[y*W + max(0, x-r)] } }
    for x in 0..<W { var s: Float = 0; for y in -r...r { s += b[min(H-1, max(0, y))*W + x] }
      for y in 0..<H { a[y*W+x] = s / Float(2*r+1); s += b[min(H-1, y+r+1)*W + x] - b[max(0, y-r)*W + x] } }
  }
  return a
}
let args = CommandLine.arguments, only = Set(args.dropFirst(3))
for f in try! FileManager.default.contentsOfDirectory(atPath: args[1]).sorted() where f.hasSuffix(".jpg") {
  let id = String(f.dropLast(4)); if !only.isEmpty && !only.contains(id) { continue }
  let cg = NSBitmapImageRep(data: try! Data(contentsOf: URL(fileURLWithPath: args[1] + "/" + f)))!.cgImage!
  let c = CGContext(data: nil, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W*4, space: cs, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
  c.draw(cg, in: CGRect(x: 0, y: 0, width: W, height: H))
  let d = c.data!.bindMemory(to: UInt8.self, capacity: W*H*4)
  let handler = VNImageRequestHandler(cgImage: c.makeImage()!), req = VNGenerateForegroundInstanceMaskRequest()
  try! handler.perform([req])
  guard let o = req.results?.first else { print(id, "NO SUBJECT"); continue }
  let pb = try! o.generateScaledMaskForImage(forInstances: o.allInstances, from: handler)
  CVPixelBufferLockBaseAddress(pb, .readOnly)
  let bp = CVPixelBufferGetBytesPerRow(pb)/4, m = CVPixelBufferGetBaseAddress(pb)!.bindMemory(to: Float.self, capacity: bp*H)
  var mask = [Float](repeating: 0, count: W*H), x0 = W, x1 = 0, y1 = 0
  for y in 0..<H { for x in 0..<W { let v = m[y*bp+x]; mask[y*W+x] = v; if v > 0.5 { x0 = min(x0, x); x1 = max(x1, x); y1 = max(y1, y) } } }
  CVPixelBufferUnlockBaseAddress(pb, .readOnly)
  var crisp: [Float]? = nil
  if let tr = traced[id] {
    let y0 = Int(tr.corner/100*Double(H)), yb = Int(tr.bottom[0].1/100*Double(H))
    var l = [Double](), rr = [Double]()
    for y in y0...yb { let row = (0..<W).filter { mask[y*W+$0] > 0.5 }; l.append(Double(row.first!)); rr.append(Double(row.last!)) }
    func fit(_ v: [Double]) -> [Double] { // local straight-line fit removes the wobble but keeps the taper
      let q = 70
      return v.indices.map { i in
        let a = max(0, i-q), b = min(v.count-1, i+q), n = Double(b-a+1), mx = Double(a+b)/2, my = v[a...b].reduce(0, +)/n
        var sxy = 0.0, sxx = 0.0; for j in a...b { sxy += (Double(j)-mx)*(v[j]-my); sxx += pow(Double(j)-mx, 2) }
        return my + sxy/sxx*(Double(i)-mx) } }
    let L = fit(l), R = fit(rr), path = CGMutablePath(), ty = tr.top/100*Double(H)
    path.move(to: CGPoint(x: L[0]+2, y: ty)); path.addLine(to: CGPoint(x: R[0]-2, y: ty))
    for i in stride(from: 0, to: R.count-14, by: 6) { path.addLine(to: CGPoint(x: R[i]-2, y: Double(y0+i))) }
    let pts = tr.bottom.map { CGPoint(x: $0.0/100*Double(W), y: $0.1/100*Double(H)) }
    for i in 0..<pts.count-1 { path.addQuadCurve(to: CGPoint(x: (pts[i].x+pts[i+1].x)/2, y: (pts[i].y+pts[i+1].y)/2), control: pts[i]) }
    for i in stride(from: L.count-15, through: 0, by: -6) { path.addLine(to: CGPoint(x: L[i]+2, y: Double(y0+i))) }
    path.closeSubpath()
    let g = CGContext(data: nil, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W, space: CGColorSpaceCreateDeviceGray(), bitmapInfo: 0)!
    g.translateBy(x: 0, y: Double(H)); g.scaleBy(x: 1, y: -1); g.setFillColor(gray: 1, alpha: 1); g.addPath(path); g.fillPath()
    let u = g.data!.bindMemory(to: UInt8.self, capacity: W*H)
    crisp = blur((0..<W*H).map { Float(u[$0])/255 }, 1)
    y1 = Int(tr.bottom.map { $0.1 }.max()!/100*Double(H))
  }
  let soft = crisp ?? blur(mask, 2).map { max(0, min(1, ($0 - 0.55) / 0.4)) }        // pull the edge in so no white rim shows
  var cast = [Float](repeating: 0, count: W*H)
  if !flat.contains(id) { // one soft light from the upper left: contact line plus a wide, low shadow
    let cx = Double(x0+x1)/2, hw = Double(x1-x0)/2
    for y in max(0, y1-70)..<min(H, y1+110) { for x in 0..<W {
      let a = pow((Double(x)-cx)/(hw*0.98), 2) + pow(Double(y-y1+4)/11, 2)
      let b = pow((Double(x)-cx-hw*0.22)/(hw*1.35), 2) + pow(Double(y-y1-6)/34, 2)
      cast[y*W+x] = Float((a < 1 ? 0.42*(1-a) : 0) + (b < 1 ? 0.26*(1-b) : 0)) } }
    cast = blur(cast, 7)
  }
  let k = clear[id] ?? 1
  for y in 0..<H { for x in 0..<W {
    let i = y*W+x, ty = Double(y)/Double(H), r = hypot(Double(x)/Double(W)-0.42, (ty-0.38)*1.1)
    let glow = max(0, 1 - r/0.75)*0.035, n = Double.random(in: -0.004...0.004)
    let a = soft[i]*k
    for q in 0..<3 {
      let bg = Float(min(1, top[q] + (bottom[q]-top[q])*ty*ty*(3-2*ty) + glow + n)) * (1 - cast[i]*[0.80, 0.88, 1.0][q])
      var p = Float(d[i*4+q])/255
      if crisp != nil { p = p*a + 1 - a } // drop the rough fringe
      d[i*4+q] = UInt8(max(0, min(255, ((crisp != nil ? Float(d[i*4+q])/255 : p)*a + p*bg*(1-a))*255 + 0.5)))
    } } }
  try! NSBitmapImageRep(cgImage: c.makeImage()!).representation(using: .jpeg, properties: [.compressionFactor: 0.88])!.write(to: URL(fileURLWithPath: args[2] + "/" + f))
  print(id, "ok", o.allInstances.count)
}
