import Foundation
import CoreGraphics

@main enum MotionCheck {
    static func main() {
        var routes = 0
        var positions = 0
        let screens = [
            CGRect(x: 0,y: 31,width: 1460,height: 801),
            CGRect(x: -1920,y: 16,width: 1920,height: 1080),
            CGRect(x: -455,y: -2160,width: 3840,height: 2123)
        ]
        for region in screens {
            for side: CGFloat in [124,172,228,314,424] {
                let perch = Layout.perch(side, on: region)
                precondition(region.contains(perch))
                for scale: CGFloat in [124,172,228,314,424] {
                    precondition(region.contains(Layout.resized(perch,to:scale,in:region)))
                }
                for x: CGFloat in [0,0.35,0.5,0.77,1] {
                    for y: CGFloat in [0,0.5,1] {
                        var frame = perch
                        frame.origin.x = region.minX + (region.width - side)*x
                        frame.origin.y = region.minY + (region.height - side)*y
                        for stride: CGFloat in [-4000,-280,260,4000] {
                            for running in [false,true] {
                                var move = Stroll(from: frame, in: region, distance: stride, running: running)
                                var maxSpeed = 0.0
                                var prev = move.start
                                let limit = running ? 1.0 : 0.44
                                repeat {
                                    let f = move.advance(running ? 1/60 : 1/32)
                                    precondition(abs(f.speed) <= limit + 0.0001)
                                    maxSpeed = max(maxSpeed, abs(f.speed))
                                    let current = Layout.keepVisible(CGRect(origin: f.point,size: frame.size),region)
                                    precondition(region.contains(current))
                                    precondition(hypot(current.minX - prev.x, current.minY - prev.y) < 25)
                                    prev = current.origin
                                    positions += 1
                                    if f.finished {
                                        precondition(f.speed == 0 && current.origin == move.goal)
                                        break
                                    }
                                } while true
                                precondition(abs(maxSpeed - limit) < 0.001)
                                routes += 1
                            }
                        }
                    }
                }
            }
        }
        print("PASS",routes,"walking and running routes,",positions,"positions. All stopped at visible targets.")
    }
}
