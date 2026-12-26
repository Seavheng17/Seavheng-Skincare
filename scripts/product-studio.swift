// Studio versions of photos that needed more than a new backdrop (macOS only).
// Build: swiftc -O scripts/product-studio.swift -o /tmp/studio
// Use:   /tmp/studio product-photos/studio src/assets/products [id ...]
// Each pack is cut along a hand-traced outline, set upright and centered at one height and baseline, and
// white-balanced from its own label. Nothing on the pack is redrawn.
import AppKit

struct Item {
  var shapes: [String]                 // outlines in % of the photo; a repeated point is a sharp corner
  var white: (Double, Double)          // a spot on the pack that should read as white
  var to = [0.955, 0.950, 0.940], black = 0.02, gamma = 1.0, calm = 0.0, denoise = 0.0
  var crisp = 0.4, dust: [(Double, Double, Double)] = []   // sharpening; specks to clean (x, y, radius in % of width)
  var turn = 0.0                       // degrees clockwise
  var height = 1200.0
  var mirror = false                   // stand it on a mirror in warm light, like the Beauty of Joseon serum photo
  var glass: [(Double, Double)] = []   // see-through bands (% of height) that pick up the backdrop
}
let cream = [0.930, 0.917, 0.892]        // label white under the warm light of the mirror set
let items: [String: Item] = [
  "ordinary-hyaluronic": Item(shapes: [
    "35.50,19.49 35.50,19.49 37.30,16.92 38.10,13.59 38.10,7.56 39.50,5.64 43.10,3.92 49.40,3.26 55.00,3.85 58.75,5.38 60.10,7.56 60.30,12.56 61.25,16.03 63.90,19.49 63.90,19.49",
    "30.00,28.46 30.00,28.46 29.50,29.87 30.50,30.77 32.35,31.41 32.35,33.08 30.90,34.67 26.40,36.41 19.90,38.64 14.75,41.15 12.50,43.59 11.80,46.67 12.00,52.56 12.00,52.56 12.50,83.33 12.50,83.33 13.50,87.82 16.50,91.28 23.50,94.23 33.50,95.90 49.50,96.54 65.50,95.90 76.00,94.10 82.75,91.15 87.00,87.44 88.10,83.33 88.10,83.33 88.00,50.51 88.00,50.51 87.60,46.67 86.80,44.23 84.00,41.46 77.60,38.38 70.50,35.69 67.10,34.44 66.00,32.95 66.00,31.49 68.50,30.51 69.20,29.74 68.50,28.46 68.50,28.46",
    "28.40,20.21 28.40,20.21 35.00,19.74 49.50,19.62 61.00,19.74 70.60,19.95 70.60,19.95 71.40,27.36 71.40,27.36 72.60,27.62 72.50,28.13 62.50,28.59 45.50,28.85 28.50,28.51 27.75,28.00 28.50,27.44 28.50,27.44"],
    white: (57.5, 62.3), to: cream, black: 0.0, gamma: 1.0, calm: 0.45, denoise: 0.03, crisp: 0.3, mirror: true),
  "ordinary-caffeine-eye": Item(shapes: [
    "39.9,23.6 39.9,23.6 40.4,19 40.4,10.2 41.1,8 43.1,6.3 46.2,5.1 49.9,4.75 53.8,5.1 57,6.3 59,8 59.7,10.2 59.7,19 60.1,23.6 60.1,23.6",
    "32.2,24.3 32.2,24.3 36,23.8 43,23.45 50,23.35 57,23.45 64,23.75 69.2,24.2 69.2,24.2 69.5,33.9 69.5,33.9 70.4,34.1 70.4,34.7 70.4,34.7 50,35.1 30.5,34.8 30.5,34.8 30.5,34.1 31.9,33.9 31.9,33.9",
    "33.5,34.6 33.5,34.6 34.2,35.9 35.6,36.8 35.4,38.5 34.5,40 30.6,42 26.8,44 24.4,46 23.3,48 23,50.5 23.1,55 23.2,70 23.2,88 23.4,91 24,93.4 27,95 33.5,95.95 42,96.35 50,96.45 59,96.2 68,95.4 74,94.1 76.7,92.2 77.4,89.5 77.5,80 77.6,65 77.6,53 77.4,50 76.9,48 75.7,46 73.5,44 69.8,42 65.6,40 64.7,38.5 64.7,36.8 66,35.9 66.7,34.6 66.7,34.6"],
    white: (45, 63), to: [0.935, 0.922, 0.898], denoise: 0.09, crisp: 0.15,
    dust: [(42.8, 27.7, 1.3), (53.2, 12.7, 1.1), (55, 7.9, 1.0)], mirror: true),
  "ordinary-peeling": Item(shapes: [
    "36.3,24.2 36.3,24.2 37.7,20 38.3,15 38.4,10 39.1,8 41.3,6.3 45,5.05 49.5,4.7 54,5.05 58,6.25 60.3,8 61.1,10 61.4,15 62.1,20 63.6,24 63.6,24",
    "29.2,24.1 29.2,24.1 36,23.75 64,23.45 71.7,23.8 71.7,23.8 72.1,28.5 72.9,33.9 72.9,33.9 74,34.2 73.9,34.9 71,35.35 63,35.8 50,36 38,35.85 30,35.4 27.8,34.95 27.8,34.5 28.9,34.2 28.9,34.2",
    "30,35 30,35 31,36.3 32.6,37.1 32.7,39.5 32.3,40.6 30.1,41.4 25.2,42.9 21.7,44.6 19.5,46.5 18.3,49 18,52 18.1,60 18.3,75 18.8,89.5 19.8,92.4 22.3,94.6 27,96.1 35,97 46,97.35 58,97.15 69,96.25 76.8,94.6 81,92.5 82.5,90 83,86 83.1,75 82.9,55 82.4,50 81.3,47 79.3,44.7 75.8,42.8 71.4,41.4 68.6,40.6 67.6,39.3 67.6,37.2 69,36.4 70.6,35 70.6,35"],
    white: (60, 64), to: cream, gamma: 0.95, mirror: true),
  "ordinary-salicylic": Item(shapes: [
    "33.6,24 33.6,24 34.7,21 35.7,17.5 36.1,13 36.2,9.2 37.5,7 40.6,5.05 44.6,3.95 48.8,3.6 53,3.95 57,5.1 59.7,7 61.1,9.2 61.2,15 61.5,18 62.5,21 63.5,24 63.5,24",
    "24.8,23.8 24.8,23.8 27.5,22.8 34,22.3 49,22 63.5,22.1 69,22.8 72.7,24.1 72.7,24.1 72.6,28 72.7,33.4 72.7,33.4 74,33.9 74.1,35.1 72.3,36.2 66,37.45 57,38.05 49,38.2 41,38.05 32,37.25 25,35.95 23.1,35 23.1,34 24.3,33.4 24.3,33.4",
    "29.5,36.5 29.5,36.5 30.6,38 30.4,39.6 28.9,40.6 23.2,42.6 18.8,45 16.4,47.5 15.5,50 15.4,55 15.7,70 16.3,86 17.5,90 19.8,93.8 23.8,96.4 31,97.9 40,98.55 49,98.7 58,98.5 67,97.7 74.2,96 78.3,93.4 80.3,90 81.2,86 82.2,75 82.7,60 82.7,51 81.9,48 79.4,45.1 74.1,42.8 68.9,41.1 66.7,39.5 66.3,38 66.8,36.5 66.8,36.5"],
    white: (55, 66), to: cream, gamma: 0.9, mirror: true),
  "ordinary-nmf-ha": Item(shapes: [
    "5.74,4.04 5.74,4.04 29.63,3.84 55.56,3.54 94.52,3.04 94.52,3.04 94.44,6.40 94.44,6.40 48.15,7.40 5.93,7.20 5.93,7.20",
    "20.93,81.00 20.93,81.00 20.93,92.80 20.93,92.80 22.04,94.60 27.41,95.60 36.30,96.10 50.00,96.40 65.56,96.36 72.22,96.14 77.78,95.60 80.00,94.80 80.96,93.00 80.96,93.00 81.26,81.00 81.26,81.00",
    "6.11,6.80 6.11,6.80 8.37,11.56 10.74,19.40 12.67,27.26 14.07,35.10 15.04,42.66 15.56,50.80 16.41,54.40 17.22,60.20 17.96,67.40 18.44,73.60 18.70,78.40 20.19,80.30 25.37,81.80 33.59,82.64 45.93,83.06 58.52,83.06 71.11,82.74 80.37,82.00 82.59,81.00 83.26,79.20 83.59,65.80 83.89,54.60 84.30,50.80 85.00,39.60 86.67,29.40 88.89,19.40 91.63,11.56 93.56,7.60 94.26,6.20 94.26,6.20"],
    white: (66.7, 47), to: [0.93, 0.925, 0.915], gamma: 0.95, denoise: 0.02, crisp: 0.3, dust: [(48.5, 79.6, 1.0)], turn: 0.3),
  "anua-heartleaf-toner": Item(shapes: [
    "23.4,2.6 23.4,2.6 23.9,1.85 25.5,1.7 46,1.6 67,1.7 68.9,1.9 69.3,2.6 69.3,2.6 69.3,16.6 69.3,16.6 23.4,16.6 23.4,16.6",
    "23,16.5 13.5,17 9.2,17.5 7.6,18.4 7.3,21 7.3,50 7.3,80 7.3,93 8.2,94.9 11.4,96.2 20,97.25 33,97.8 46,97.95 60,97.8 73,97.2 81.3,96.2 85.1,94.9 86.2,93 86.3,80 86.3,50 86.3,21 86.1,18.4 84.6,17.5 80,17 69.5,16.4 46,16.2"],
    white: (30, 40), to: [0.975, 0.972, 0.965], glass: [(16.4, 25.7), (87, 99)]),
  "bare-shimmer-balm": Item(shapes: [
    "23.3,19 23.3,19 23.3,5 23.3,5 23.9,4.2 28,3.7 38,3.4 50,3.35 62,3.45 71,3.8 75,4.3 75.7,5.1 75.7,5.1 75.7,19 75.7,19",
    "22.1,31 22.1,31 22.1,18.1 22.1,18.1 27,17.7 38,17.5 50,17.45 63,17.6 73,17.9 77.1,18.3 77.1,18.3 77.1,31 77.1,31",
    "18.8,35 18.8,35 18.8,29.7 18.8,29.7 24,29.4 50,29.2 75,29.4 80.7,29.7 80.7,29.7 80.7,35 80.7,35",
    "9.8,33.6 9.8,33.6 14,33.2 30,33.05 50,33 70,33.05 86,33.2 89.9,33.6 89.9,33.6 89.9,94.4 89.9,94.4 89.2,95 84.5,95.55 74,95.9 60,96.1 50,96.1 38,96.05 25,95.75 15,95.25 10.6,94.85 9.8,94.4 9.8,94.4"],
    white: (0, 0), gamma: 0.96),
]
let top = [0.957, 0.937, 0.906], bottom = [0.890, 0.851, 0.796]   // same backdrop as product-backdrop.swift
let W = 1280, H = 1600, cs = CGColorSpace(name: CGColorSpace.sRGB)!
func rgba() -> CGContext { let c = CGContext(data: nil, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W*4, space: cs, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!; c.interpolationQuality = .high; return c }
func bytes(_ c: CGContext) -> UnsafeMutablePointer<UInt8> { c.data!.bindMemory(to: UInt8.self, capacity: c.bytesPerRow*c.height) }
func wall(_ x: Int, _ y: Int, _ q: Int) -> Double {
  let ty = Double(y)/Double(H), r = hypot(Double(x)/Double(W)-0.42, (ty-0.38)*1.1)
  return min(1, top[q] + (bottom[q]-top[q])*ty*ty*(3-2*ty) + max(0, 1-r/0.75)*0.035)
}
func blur(_ v: [Double], _ r: Int) -> [Double] {
  var a = v, b = v
  for _ in 0..<2 {
    for y in 0..<H { var s = 0.0; for x in -r...r { s += a[y*W + min(W-1, max(0, x))] }
      for x in 0..<W { b[y*W+x] = s/Double(2*r+1); s += a[y*W + min(W-1, x+r+1)] - a[y*W + max(0, x-r)] } }
    for x in 0..<W { var s = 0.0; for y in -r...r { s += b[min(H-1, max(0, y))*W + x] }
      for y in 0..<H { a[y*W+x] = s/Double(2*r+1); s += b[min(H-1, y+r+1)*W + x] - b[max(0, y-r)*W + x] } }
  }
  return a
}
func spline(_ s: String, _ w: Double, _ h: Double) -> CGPath {
  let p = s.split(separator: " ").map { t -> CGPoint in let v = t.split(separator: ",").map { Double($0)! }; return CGPoint(x: v[0]/100*w, y: v[1]/100*h) }
  let g = CGMutablePath(), n = p.count; g.move(to: p[0])
  for i in 0..<n { let a = p[(i+n-1)%n], b = p[i], c = p[(i+1)%n], d = p[(i+2)%n]
    let L = hypot(c.x-b.x, c.y-b.y), l0 = max(hypot(b.x-a.x, b.y-a.y), 0.001), l1 = max(hypot(d.x-c.x, d.y-c.y), 0.001)
    func tan(_ u: CGPoint, _ m: CGPoint, _ v: CGPoint, _ p: Double, _ q: Double) -> CGPoint { // length-aware, so long sides stay straight
      if p < 0.01 || q < 0.01 { return .zero }
      let k = 1/(p+q); return CGPoint(x: ((m.x-u.x)/p*q + (v.x-m.x)/q*p)*k, y: ((m.y-u.y)/p*q + (v.y-m.y)/q*p)*k) }
    let t0 = tan(a, b, c, l0, max(L, 0.001)), t1 = tan(b, c, d, max(L, 0.001), l1)
    g.addCurve(to: c, control1: CGPoint(x: b.x+t0.x*L/3, y: b.y+t0.y*L/3), control2: CGPoint(x: c.x-t1.x*L/3, y: c.y-t1.y*L/3)) }
  g.closeSubpath(); return g
}
func save(_ c: CGContext, _ path: String) { try! NSBitmapImageRep(cgImage: c.makeImage()!).representation(using: .jpeg, properties: [.compressionFactor: 0.9])!.write(to: URL(fileURLWithPath: path)) }
func put(_ v: Double) -> UInt8 { UInt8(max(0, min(255, v*255 + 0.5))) }
let args = CommandLine.arguments, only = Set(args.dropFirst(3)), ci = CIContext()
/// Mirror set: light from the left, a clear reflection that follows the curve of the base, and a fine contact line.
func mirrored(_ id: String, _ pack: [Double], _ mask: [Double], _ base: Int) {
  func foot(_ x: Int) -> Int { for y in stride(from: H-1, to: 0, by: -1) where mask[y*W+x] > 0.5 { return y }; return 0 }
  let xs = (0..<W).filter { foot($0) > base-260 }, l = xs.first!, r = xs.last!, cx = Double(l+r)/2, hw = Double(r-l)/2
  let rise = Double(2*foot(Int(cx)) - foot(Int(cx-hw*0.6)) - foot(Int(cx+hw*0.6)))/2/0.36, mid = Double(foot(Int(cx)))
  let lit = [0.966, 0.960, 0.942], dim = [0.905, 0.888, 0.848]
  let soft = (0..<3).map { q in blur((0..<W*H).map { pack[$0*3+q]*mask[$0] }, 2) }, softMask = blur(mask, 2)
  // the base touches the mirror only where it follows this curve; the rounded corners lift off it
  let touch = (0..<W).map { x -> Double in let f = foot(x); return f == 0 ? 0 : max(0, 1 - abs(mid - rise*pow((Double(x)-cx)/hw, 2) - Double(f))/14) }
  let out = rgba(), o = bytes(out)
  for y in 0..<H { for x in 0..<W { let i = y*W+x, n = Double.random(in: -0.004...0.004)
    let s = max(0, min(1, (Double(x)/Double(W)+0.10*Double(y)/Double(H)-0.35)/0.6)), side = s*s*(3-2*s)
    let line = mid - rise*pow((Double(x)-cx)/hw, 2), below = Double(y)-line
    var m = 0.0, j = 0
    if below > 0 { j = max(0, min(H-1, Int(2*line)-y-2))*W+x; m = softMask[j]*(0.66-0.32*min(1, below/250)) }
    let near = below > -14 ? 0.30*exp(-abs(below-1)/4)*touch[x] : 0
    for q in 0..<3 { let b = lit[q]+(dim[q]-lit[q])*side - 0.012*Double(y)/Double(H) + n
      let mirror = softMask[j] > 0.02 ? min(1, soft[q][j]/softMask[j])*[0.97, 0.94, 0.88][q] : b
      let floor = (b*(1-m) + mirror*m)*(1-near*[0.85, 0.95, 1][q])
      o[i*4+q] = put(pack[i*3+q]*mask[i] + floor*(1-mask[i])) }
    o[i*4+3] = 255 } }
  save(out, "\(args[2])/\(id).jpg"); print(id, "ok (mirror)")
}
func load(_ id: String) -> CGImage { NSBitmapImageRep(data: try! Data(contentsOf: URL(fileURLWithPath: "\(args[1])/\(id).jpg")))!.cgImage! }

for (id, it) in items.sorted(by: { $0.key < $1.key }) where only.isEmpty || only.contains(id) {
  let base = it.mirror ? 1345.0 : 1410
  var im = load(id); let w = Double(im.width), h = Double(im.height)
  if it.denoise > 0 { let i = CIImage(cgImage: im); im = ci.createCGImage(i.applyingFilter("CINoiseReduction", parameters: ["inputNoiseLevel": it.denoise, "inputSharpness": 0.5]), from: i.extent, format: .RGBA8, colorSpace: cs)! }
  let paths = it.shapes.map { spline($0, w, h) }, spin = CGAffineTransform(rotationAngle: it.turn * .pi/180)
  var box = CGRect.null; for p in paths { var s = spin; box = box.union(p.copy(using: &s)!.boundingBoxOfPath) }
  let k = it.height/box.height
  // photo pixels (y down) -> canvas pixels (y down): turn, scale, then center on the shared baseline
  let t = spin.concatenating(CGAffineTransform(translationX: -box.midX, y: -box.maxY)).concatenating(CGAffineTransform(scaleX: k, y: k)).concatenating(CGAffineTransform(translationX: Double(W)/2, y: base))
  let flip = CGAffineTransform(a: 1, b: 0, c: 0, d: -1, tx: 0, ty: Double(H))
  let src = rgba(); src.concatenate(t.concatenating(flip)); src.translateBy(x: 0, y: h); src.scaleBy(x: 1, y: -1); src.draw(im, in: CGRect(x: 0, y: 0, width: w, height: h))
  let sharp = rgba(); let si = CIImage(cgImage: src.makeImage()!)
  sharp.draw(ci.createCGImage(si.clampedToExtent().applyingFilter("CIUnsharpMask", parameters: ["inputRadius": 1.6, "inputIntensity": it.crisp]), from: si.extent, format: .RGBA8, colorSpace: cs)!, in: si.extent)
  for s in it.dust { // fill each speck from the clean surface directly above and below it
    let c = CGPoint(x: s.0/100*w, y: s.1/100*h).applying(t), rad = Int(s.2/100*w*k), px = bytes(sharp), cx = Int(c.x), cy = Int(c.y)
    for x in cx-rad...cx+rad { for q in 0..<3 {
      func edge(_ y: Int) -> Double { (0..<4).reduce(0.0) { $0 + Double(px[((y + (y < cy ? -$1 : $1))*W+x)*4+q]) }/4 }
      let a = edge(cy-rad-1), b = edge(cy+rad+1)
      for y in cy-rad...cy+rad { let e = min(1, max(0, (1-hypot(Double(x-cx), Double(y-cy))/Double(rad))*3)), f = Double(y-cy+rad)/Double(2*rad), i = (y*W+x)*4+q
        px[i] = UInt8(Double(px[i])*(1-e) + (a+(b-a)*f)*e) } } } }
  let mk = CGContext(data: nil, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W, space: CGColorSpaceCreateDeviceGray(), bitmapInfo: 0)!
  mk.setFillColor(gray: 1, alpha: 1); mk.concatenate(t.concatenating(flip)); for p in paths { mk.addPath(p); mk.fillPath() }
  let u = bytes(mk), mask = blur((0..<W*H).map { Double(u[$0])/255 }, 1).map { max(0, min(1, ($0-0.4)/0.55)) }
  let d = bytes(sharp)
  var gain = [1.0, 1, 1]
  if it.white.0 > 0 { let c = CGPoint(x: it.white.0/100*w, y: it.white.1/100*h).applying(t); var s = [0.0, 0, 0]
    for y in -7...7 { for x in -7...7 { for q in 0..<3 { s[q] += Double(d[((Int(c.y)+y)*W+Int(c.x)+x)*4+q])/255/225 } } }
    gain = (0..<3).map { pow(it.to[$0], 1/it.gamma)/(s[$0]-it.black) }; print(id, "label was", s.map { Int($0*255) }) }
  var pack = [Double](repeating: 0, count: W*H*3)
  let inv = t.inverted()
  for y in 0..<H { for x in 0..<W { let i = y*W+x; if mask[i] == 0 { continue }
    var c = (0..<3).map { q in pow(max(0, (Double(d[i*4+q])/255 - (it.white.0 > 0 ? it.black : 0))*gain[q]), it.gamma) }
    let hi = c.max()!, lo = c.min()!, g = (c[0]+c[1]+c[2])/3, calm = it.calm*max(0, 1-(hi-lo)/0.14) // quiet a tint only where the pack is near neutral
    for q in 0..<3 { c[q] += (g*[1.004, 1, 0.992][q]-c[q])*calm; if c[q] > 0.9 { c[q] = 0.9 + 0.1*(1-exp(-(c[q]-0.9)/0.1)) } }
    if !it.glass.isEmpty { let py = CGPoint(x: x, y: y).applying(inv).y/h*100
      if it.glass.contains(where: { py >= $0.0 && py <= $0.1 }) { for q in 0..<3 { c[q] *= 0.6 + 0.4*wall(x, y, q)/0.97 } } }
    for q in 0..<3 { pack[i*3+q] = c[q] } } }
  if it.mirror { mirrored(id, pack, mask, Int(base)); continue }
  // floor: a tight contact line, a soft shadow falling right, and a short reflection under each column of the base
  var foot = [Int](repeating: -1, count: W)
  for x in 0..<W { for y in stride(from: H-1, to: 0, by: -1) where mask[y*W+x] > 0.5 { foot[x] = y; break } }
  let xs = foot.indices.filter { foot[$0] > Int(base)-160 }, l = Double(xs.first!), r = Double(xs.last!), hw = (r-l)/2, cx = (l+r)/2
  var tight = [Double](repeating: 0, count: W*H), wide = tight
  for y in Int(base)-90..<H { for x in 0..<W { let i = y*W+x
    if foot[x] > 0, y > foot[x]-6 { tight[i] = 0.42*exp(-Double(max(0, y-foot[x]))/9)*max(0, 1-pow((Double(x)-cx)/hw, 6)) }
    let e = pow((Double(x)-cx-hw*0.30)/(hw*1.55), 2) + pow((Double(y)-base+8)/48, 2); wide[i] = e < 1 ? 0.24*pow(1-e, 1.3) : 0 } }
  tight = blur(tight, 3); wide = blur(wide, 12)
  let soft = (0..<3).map { q in blur((0..<W*H).map { pack[$0*3+q] }, 3) }, softMask = blur(mask, 3)
  let out = rgba(), o = bytes(out)
  for y in 0..<H { for x in 0..<W { let i = y*W+x, n = Double.random(in: -0.004...0.004)
    var m = 0.0, j = 0
    if foot[x] > Int(base)-160, y > foot[x] { let dy = y-foot[x]; j = max(0, foot[x]-3-dy)*W+x; m = dy < 105 ? 0.28*pow(1-Double(dy)/105, 1.6)*mask[j]*min(1, max(0, min(Double(x)-l, r-Double(x))/45)) : 0 }
    for q in 0..<3 { var b = wall(x, y, q)+n; let sh = (1-tight[i]*[0.85, 0.92, 1][q])*(1-wide[i]*[0.80, 0.88, 1][q])
      b = b*sh; if m > 0 { b = b*(1-m) + min(1, soft[q][j]/max(softMask[j], 0.05))*[1, 0.985, 0.955][q]*m }
      o[i*4+q] = put(pack[i*3+q]*mask[i] + b*(1-mask[i])) }
    o[i*4+3] = 255 } }
  save(out, "\(args[2])/\(id).jpg"); print(id, "ok, scale", String(format: "%.2f", k))
}

// Round Lab's foam scene: keep the tube, foam and shadows, and change only the blue paper behind them to our sand.
let scene = "roundlab-dokdo-cleanser"
if only.isEmpty || only.contains(scene) {
  let im = load(scene), side = 1450.0, x0 = Double(W)/2 - side*0.502, y0 = 62.0
  let c = rgba(); c.draw(im, in: CGRect(x: x0, y: Double(H)-y0-side, width: side, height: side))
  let s = CIImage(cgImage: c.makeImage()!)
  let e = rgba(); e.draw(ci.createCGImage(s.applyingFilter("CIUnsharpMask", parameters: ["inputRadius": 1.6, "inputIntensity": 0.35]), from: s.extent, format: .RGBA8, colorSpace: cs)!, in: s.extent)
  let d = bytes(e)
  let mk = CGContext(data: nil, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W, space: CGColorSpaceCreateDeviceGray(), bitmapInfo: 0)!
  mk.translateBy(x: x0, y: Double(H)-y0); mk.scaleBy(x: 1, y: -1); mk.setFillColor(gray: 1, alpha: 1)
  mk.addPath(spline("35.9,21 35.9,21 63.6,20.9 63.6,20.9 62.1,34 60.5,54 59.6,69.5 59.6,69.5 59.4,79.3 59.4,79.3 57,80.1 50,80.4 44.5,80.4 42.3,79.6 42.3,79.6 41.9,70 41.9,70 40.4,55 37.9,34", side, side)); mk.fillPath()
  let tube = blur((0..<W*H).map { Double(bytes(mk)[$0])/255 }, 1)
  // blue paper: flood in from the frame so the blue band on the tube and tints in the foam are left alone
  let red = blur((0..<W*H).map { Double(d[$0*4]) }, 3), blue = blur((0..<W*H).map { Double(d[$0*4+2]) }, 3) // smooth over blocky JPEG color
  func paper(_ i: Int) -> Double { let r = red[i], b = blue[i]; return max(0, min(1, (1 - r/max(b, 1) - 0.095)/0.07)) }
  var seen = [Bool](repeating: false, count: W*H), stack = [Int]()
  let bx = max(0, Int(x0)+3)...min(W-1, Int(x0+side)-4), by = (Int(y0)+3)...(Int(y0+side)-4)
  for x in bx { for y in [by.lowerBound, by.upperBound] { stack.append(y*W+x) } }; for y in by { for x in [bx.lowerBound, bx.upperBound] { stack.append(y*W+x) } }
  while let i = stack.popLast() { let x = i%W, y = i/W; if seen[i] || !bx.contains(x) || !by.contains(y) || tube[i] > 0.5 { continue }
    let v = paper(i); if v <= 0.02 { continue }; seen[i] = true; if v < 0.35 { continue }
    stack += [i-1, i+1, i-W, i+W].filter { $0 >= 0 && $0 < W*H } }
  let ref = 0.2126*182 + 0.7152*215 + 0.0722*225, o = rgba(), p = bytes(o)
  var shade = [Double](repeating: 1, count: W*H), a = [Double](repeating: 1, count: W*H)
  for y in 0..<H { for x in 0..<W { let i = y*W+x
    if bx.contains(x) && by.contains(y) { a[i] = seen[i] ? paper(i)*(1-tube[i]) : 0
      let L = 0.2126*Double(d[i*4]) + 0.7152*Double(d[i*4+1]) + 0.0722*Double(d[i*4+2]); shade[i] = min(1, L/ref) } } }
  a = blur(a, 1)
  for y in 0..<H { for x in 0..<W { let i = y*W+x, n = Double.random(in: -0.004...0.004)
    // the blue paper bounced onto the foam and the white of the tube: bring those near-whites back to neutral
    let c0 = (0..<3).map { Double(d[i*4+$0])/255 }, L = 0.2126*c0[0] + 0.7152*c0[1] + 0.0722*c0[2], sat = c0.max()!-c0.min()!
    let fix = tube[i] > 0.5 ? 0.7*max(0, 1-sat/0.12) : 0.85, clean = (0..<3).map { min(1, (c0[$0] + (L*[1.012, 1, 0.98][$0]-c0[$0])*fix)*1.02) }
    let k = 1-(1-shade[i])*0.62                                       // lift the hard blue shadow to a soft one
    for q in 0..<3 { let bg = (wall(x, y, q)*0.955+n)*pow(k, [0.92, 1, 1.14][q])
      let g = clean[q]
      p[i*4+q] = put(g*(1-a[i]) + bg*a[i]) }
    p[i*4+3] = 255 } }
  save(o, "\(args[2])/\(scene).jpg"); print(scene, "ok")
}

// Round Lab scenes on blue: outside the pack, brightness is kept (texture, ripples, shadow) and the blue becomes sand.
struct Scene {
  var pack: [String], middle: Double, paper: Double     // outlines; pack center (% across); usual brightness of the blue
  var cream: Double? = nil                              // brightness of white cream in the scene, if any
  var glass: [(Double, Double)] = []                    // white or clear bands of the pack (% of height) that picked up the blue
}
let scenes: [String: Scene] = [
  "roundlab-dokdo-lotion": Scene(pack: [
    "43.4,26.5 43.4,26.5 43.4,14.2 43.4,14.2 44.1,13.4 50.5,13.2 57,13.5 57.9,14.2 57.9,14.2 57.9,26.5 57.9,26.5",
    "43,26.2 37.8,26.5 36.2,27.3 35.9,29 35.9,29 35.7,65 35.6,83 35.6,83 36.6,84.9 40,85.5 50,85.8 60,85.4 63.7,84.5 64.5,83 64.5,83 64.7,65 64.9,29 64.9,29 64.6,27.3 63.2,26.5 58,26 50,25.8"], middle: 50.2, paper: 0.80, cream: 0.87, glass: [(13, 61.2), (76.7, 86)]),
  "roundlab-birch-cream": Scene(pack: [
    "34.6,43.3 34.6,43.3 34.3,37 34.9,35.8 38,35.2 44,34.85 50,34.75 57,34.9 63,35.5 64.7,36.4 65,37.2 65,43.3 65,43.3",
    "34.8,42.8 34.8,42.8 33.9,45 33.75,47 33.75,61.5 34.2,63.8 35.7,65.4 39,66.4 45,66.75 51,66.85 57,66.7 61.3,66.2 63.8,65 64.9,63.3 65.3,61 65.3,47 65.2,45 64.8,42.8 64.8,42.8"], middle: 49.5, paper: 0.885, glass: [(34, 44.4), (62.6, 67)]),
]
for (id, sc) in scenes.sorted(by: { $0.key < $1.key }) where only.isEmpty || only.contains(id) {
  let im = load(id), side = 1600.0, x0 = Double(W)/2 - side*sc.middle/100
  let c = rgba(); c.draw(im, in: CGRect(x: x0, y: 0, width: side, height: side))
  let s = CIImage(cgImage: c.makeImage()!), e = rgba()
  e.draw(ci.createCGImage(s.clampedToExtent().applyingFilter("CIUnsharpMask", parameters: ["inputRadius": 1.8, "inputIntensity": 0.35]), from: s.extent, format: .RGBA8, colorSpace: cs)!, in: s.extent)
  let d = bytes(e)
  let mk = CGContext(data: nil, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W, space: CGColorSpaceCreateDeviceGray(), bitmapInfo: 0)!
  mk.translateBy(x: x0, y: Double(H)); mk.scaleBy(x: 1, y: -1); mk.setFillColor(gray: 1, alpha: 1)
  for p in sc.pack { mk.addPath(spline(p, side, side)); mk.fillPath() }
  let u = bytes(mk), pack = blur((0..<W*H).map { Double(u[$0])/255 }, 1)
  let red = blur((0..<W*H).map { Double(d[$0*4]) }, 3), blue = blur((0..<W*H).map { Double(d[$0*4+2]) }, 3)
  let o = rgba(), px = bytes(o)
  for y in 0..<H { for x in 0..<W { let i = y*W+x
    let v = (0..<3).map { Double(d[i*4+$0])/255 }, L = 0.2126*v[0] + 0.7152*v[1] + 0.0722*v[2], sat = v.max()! - v.min()!
    let isBlue = sc.cream == nil ? 1 : max(0, min(1, (1 - red[i]/max(blue[i], 1) - 0.05)/0.12))
    let r = L/sc.paper, lift = r < 1 ? pow(r, 0.72) : r               // soften the hard shadow
    let py = Double(y)/side*100, inGlass = sc.glass.contains { py >= $0.0 && py <= $0.1 }
    let calm = inGlass ? 0.8 : 0.75*max(0, 1-sat/0.12)
    for q in 0..<3 {
      let sand = wall(x, y, q)*0.965
      var bg = lift <= 1 ? sand*pow(lift, [0.92, 1, 1.14][q]) : sand + (1-sand)*min(1, (lift-1)/0.13)
      if let w = sc.cream { bg = bg*isBlue + min(0.985, pow(L/w, 0.8)*[0.955, 0.942, 0.918][q])*(1-isBlue) }
      let own = v[q] + (L*[1.012, 1, 0.98][q]-v[q])*calm
      px[i*4+q] = put(own*pack[i] + bg*(1-pack[i])) }
    px[i*4+3] = 255 } }
  save(o, "\(args[2])/\(id).jpg"); print(id, "ok")
}
