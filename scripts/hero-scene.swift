// The home page picture: real product photos (cut out, not redrawn) set together in one warm studio scene (macOS only).
// Build: swiftc -O scripts/hero-scene.swift -o /tmp/hero
// Use:   /tmp/hero product-photos/hero hero.png   (then save WebP copies at 2560, 1280 and 640 px wide)
import AppKit

struct Pack { var file: String, x: Double, base: Double, height: Double
  var end: (y: Double, rise: Double, corner: Double)? = nil   // where the pack stops, if its photo includes a reflection
  var even = 0 }                                                // evens out a rough cut edge
struct Plinth { var x: Double, top: Double, bottom: Double, w: Double }

let W = 2560, H = 1440, cs = CGColorSpace(name: CGColorSpace.sRGB)!
let floorY = 1050.0
let plinths = [Plinth(x: 1585, top: 850, bottom: 1130, w: 400), Plinth(x: 2215, top: 925, bottom: 1140, w: 380)]
let packs = [ // back to front
  Pack(file: "centella-ampoule", x: 1585, base: 862, height: 545),
  Pack(file: "glow-serum-propolis-niacinamide", x: 2215, base: 937, height: 470, end: (566, 7, 12)),
  Pack(file: "skin1004-madagascar-centella-light-cleansing-oil", x: 1905, base: 1150, height: 760),
  Pack(file: "green-plum-cleanser", x: 1290, base: 1175, height: 660, end: (869, 8, 3), even: 5),
  Pack(file: "dynasty-cream", x: 1625, base: 1232, height: 300, end: (364, 12, 8)),
]
func ctx(_ w: Int = W, _ h: Int = H) -> CGContext { let c = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w*4, space: cs, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!; c.interpolationQuality = .high; return c }
func px(_ c: CGContext) -> UnsafeMutablePointer<UInt8> { c.data!.bindMemory(to: UInt8.self, capacity: c.bytesPerRow*c.height) }
func smooth(_ a: Double, _ b: Double, _ v: Double) -> Double { let t = max(0, min(1, (v-a)/(b-a))); return t*t*(3-2*t) }
func blur(_ v: [Double], _ r: Int) -> [Double] {
  if r < 1 { return v }; var a = v, b = v
  for _ in 0..<3 {
    for y in 0..<H { var s = 0.0; for x in -r...r { s += a[y*W + min(W-1, max(0, x))] }
      for x in 0..<W { b[y*W+x] = s/Double(2*r+1); s += a[y*W + min(W-1, x+r+1)] - a[y*W + max(0, x-r)] } }
    for x in 0..<W { var s = 0.0; for y in -r...r { s += b[min(H-1, max(0, y))*W + x] }
      for y in 0..<H { a[y*W+x] = s/Double(2*r+1); s += b[min(H-1, y+r+1)*W + x] - b[max(0, y-r)*W + x] } } }
  return a
}
/// Grey drawing (y down) to an array.
func mask(_ draw: (CGContext) -> Void) -> [Double] {
  let c = CGContext(data: nil, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W, space: CGColorSpaceCreateDeviceGray(), bitmapInfo: 0)!
  c.translateBy(x: 0, y: Double(H)); c.scaleBy(x: 1, y: -1); c.setFillColor(gray: 1, alpha: 1); draw(c)
  let p = c.data!.bindMemory(to: UInt8.self, capacity: W*H); return (0..<W*H).map { Double(p[$0])/255 }
}
var img = [Double](repeating: 0, count: W*H*3)
func shade(_ m: [Double], _ amount: Double, _ tint: [Double] = [0.80, 0.90, 1.0]) { for i in 0..<W*H where m[i] > 0.001 { for q in 0..<3 { img[i*3+q] *= 1 - m[i]*amount*tint[q] } } }

// wall and table
let wallC = [0.925, 0.893, 0.843], lit = [0.965, 0.944, 0.908], table = [0.938, 0.910, 0.864]
for y in 0..<H { for x in 0..<W { let i = y*W+x, fx = Double(x)/Double(W), fy = Double(y)/Double(H)
  let glow = 1 - smooth(0, 0.75, hypot((fx-0.60)*1.1, (fy-0.34)*0.9)), t = smooth(floorY-3, floorY+5, Double(y)), near = smooth(floorY, Double(H), Double(y))
  for q in 0..<3 { let w = wallC[q] + (lit[q]-wallC[q])*glow, f = table[q] + (lit[q]-table[q])*(0.75*glow+0.35*near); img[i*3+q] = w*(1-t) + f*t } } }
shade(blur(mask { $0.fill(CGRect(x: 0, y: floorY-10, width: Double(W), height: 12)) }, 7), 0.10)

// soft palm-leaf shadow on the wall
let palm = mask { c in
  func frond(_ ox: Double, _ oy: Double, _ angle: Double, _ size: Double) {
    c.saveGState(); c.translateBy(x: ox, y: oy); c.rotate(by: angle); c.scaleBy(x: size, y: size)
    for i in 0..<11 { let t = Double(i)/10, x = 60 + 760*t, len = 420*(1-0.62*t)*(0.55+0.45*sin(Double.pi*min(1, t+0.25)))
      for side in [-1.0, 1.0] { c.saveGState(); c.translateBy(x: x, y: 0); c.rotate(by: side*(1.05-0.45*t))
        let p = CGMutablePath(); p.move(to: .zero); p.addQuadCurve(to: CGPoint(x: len, y: 0), control: CGPoint(x: len*0.45, y: -30)); p.addQuadCurve(to: .zero, control: CGPoint(x: len*0.45, y: 30)); c.addPath(p); c.fillPath(); c.restoreGState() } }
    c.fill(CGRect(x: 0, y: -4, width: 900, height: 8)); c.restoreGState() }
  frond(2620, -60, 2.55, 1.25); frond(1950, -260, 2.0, 1.0) }
let wallOnly = (0..<W*H).map { 1 - smooth(floorY-6, floorY+2, Double($0/W)) }
let palmSoft = blur(palm, 13); shade((0..<W*H).map { palmSoft[$0]*wallOnly[$0] }, 0.13)

/// Shadow on the table, falling to the right, plus a tight dark line where the object stands.
func ground(_ x: Double, _ base: Double, _ w: Double, _ ry: Double, _ strength: Double, clip: [Double]? = nil) {
  let long = blur(mask { c in let p = CGMutablePath(); p.move(to: CGPoint(x: x-w*0.46, y: base-ry*0.6)); p.addLine(to: CGPoint(x: x+w*1.5, y: base-ry*2.6)); p.addLine(to: CGPoint(x: x+w*1.6, y: base-ry*0.6)); p.addLine(to: CGPoint(x: x+w*0.40, y: base+ry*0.8)); p.closeSubpath(); c.addPath(p); c.fillPath() }, 16)
  let near = blur(mask { $0.fillEllipse(in: CGRect(x: x-w*0.53, y: base-ry*1.1, width: w*1.08, height: ry*2.1)) }, 7)
  let tight = blur(mask { $0.fillEllipse(in: CGRect(x: x-w*0.49, y: base-ry*0.9, width: w*0.98, height: ry*1.5)) }, 2)
  func k(_ m: [Double]) -> [Double] { clip == nil ? m : (0..<W*H).map { m[$0]*clip![$0] } }
  shade(k(long), 0.17*strength); shade(k(near), 0.20*strength); shade(k(tight), 0.30*strength)
}
// round stone plinths: lit from the left
var tops: [(Plinth, [Double])] = []
for p in plinths {
  let ry = p.w*0.052, l = p.x-p.w/2
  ground(p.x, p.bottom, p.w, ry*1.1, 1)
  let body = mask { c in c.fill(CGRect(x: l, y: p.top, width: p.w, height: p.bottom-p.top)); c.fillEllipse(in: CGRect(x: l, y: p.bottom-ry, width: p.w, height: ry*2)) }
  let top = mask { $0.fillEllipse(in: CGRect(x: l, y: p.top-ry, width: p.w, height: ry*2)) }
  for y in Int(p.top-ry)-2...Int(p.bottom+ry)+2 { for x in Int(l)-2...Int(l+p.w)+2 { let i = y*W+x, u = max(-1, min(1, (Double(x)-p.x)/(p.w/2)))
    let turn = 0.93 + 0.075*cos((u+0.45)*1.25) - 0.17*smooth(0.05, 1, u) - 0.05*smooth(0.55, 1, -u) - 0.05*smooth(p.top, p.bottom, Double(y)), grain = Double.random(in: -0.010...0.010)
    for q in 0..<3 { let s = [0.905, 0.862, 0.800][q]*turn + grain; img[i*3+q] = img[i*3+q]*(1-body[i]) + s*body[i]
      let t = [0.962, 0.938, 0.900][q] - 0.03*smooth(-1, 1, u) + grain*0.5; img[i*3+q] = img[i*3+q]*(1-top[i]) + t*top[i] } } }
  tops.append((p, top))
}
// products
let ci = CIContext()
for p in packs {
  let im = NSBitmapImageRep(data: try! Data(contentsOf: URL(fileURLWithPath: "\(CommandLine.arguments[1])/\(p.file).png")))!.cgImage!
  let iw = im.width, ih = im.height, s = ctx(iw, ih); s.draw(im, in: CGRect(x: 0, y: 0, width: iw, height: ih)); let d = px(s)
  if let e = p.end { // stop at the curved foot of the pack
    let row = Int(e.y-e.rise-e.corner)-4, on = (0..<iw).filter { d[(row*iw+$0)*4+3] > 128 }, a = Double(on.first!), b = Double(on.last!)
    for x in 0..<iw { let u = max(-1, min(1, (Double(x)-(a+b)/2)/((b-a)/2))), stop = e.y - e.rise*u*u - e.corner*pow(abs(u), 14)
      for y in 0..<ih { let k = max(0, min(1, stop-Double(y)+0.5)); if k < 1 { for q in 0..<4 { d[(y*iw+x)*4+q] = UInt8(Double(d[(y*iw+x)*4+q])*k) } } } } }
  let foot = p.end?.y ?? Double(ih), k = p.height/foot, w = Double(iw)*k
  var solid = (0..<iw).filter { d[(Int(foot*0.9)*iw+$0)*4+3] > 128 }; if solid.isEmpty { solid = [0, iw-1] }
  let mid = Double(solid.first!+solid.last!)/2*k, fw = Double(solid.last!-solid.first!)*k
  let big = CIImage(cgImage: s.makeImage()!).applyingFilter("CILanczosScaleTransform", parameters: ["inputScale": k]).applyingFilter("CIUnsharpMask", parameters: ["inputRadius": 1.8, "inputIntensity": 0.35])
  let layer = ctx(); layer.draw(ci.createCGImage(big, from: CGRect(x: 0, y: 0, width: Double(iw)*k, height: Double(ih)*k), format: .RGBA8, colorSpace: cs)!, in: CGRect(x: p.x-mid, y: Double(H)-p.base-(Double(ih)-foot)*k, width: w, height: Double(ih)*k))
  let o = px(layer), even = p.even > 0 ? blur((0..<W*H).map { Double(o[$0*4+3])/255 }, p.even) : [], on = tops.first { abs($0.0.x-p.x) < 5 && p.base < $0.0.bottom-150 }
  ground(p.x, p.base-fw*0.02, fw, max(9, fw*0.045), on == nil ? 1 : 0.95, clip: on?.1)
  for i in 0..<W*H { let a0 = Double(o[i*4+3])/255; if a0 < 0.004 { continue }
    let a = smooth(0.35, 0.98, a0)*(p.even > 0 ? smooth(0.52, 0.70, even[i]) : 1) // trim the pale fringe left by the white photo background
    for q in 0..<3 { let v = min(1, Double(o[i*4+q])/255/a0)*[0.995, 0.982, 0.955][q]; img[i*3+q] = img[i*3+q]*(1-a) + v*a } }
}
let out = ctx(), o = px(out)
for i in 0..<W*H { let n = Double.random(in: -0.005...0.005); for q in 0..<3 { o[i*4+q] = UInt8(max(0, min(255, (img[i*3+q]+n)*255+0.5))) }; o[i*4+3] = 255 }
try! NSBitmapImageRep(cgImage: out.makeImage()!).representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: CommandLine.arguments[2]))
