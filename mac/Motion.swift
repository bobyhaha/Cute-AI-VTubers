import Foundation
import CoreGraphics

// All coordinates here are in AppKit screen points, including displays left of or
// below the main display. A window keeps its feet planted when changing size.
enum Layout {
    static func limit(_ x: CGFloat, _ low: CGFloat, _ high: CGFloat) -> CGFloat {
        min(max(x, low), max(low, high))
    }
    static func keepVisible(_ rect: CGRect, _ area: CGRect) -> CGRect {
        var result = rect
        result.origin.x = limit(rect.minX, area.minX, area.maxX - rect.width)
        result.origin.y = limit(rect.minY, area.minY, area.maxY - rect.height)
        return result
    }
    static func perch(_ side: CGFloat, on area: CGRect) -> CGRect {
        keepVisible(CGRect(x: area.maxX - side - 16, y: area.minY + 1, width: side, height: side), area)
    }
    static func resized(_ frame: CGRect, to side: CGFloat, in area: CGRect) -> CGRect {
        let size = min(side, area.width, area.height)
        return keepVisible(CGRect(x: frame.midX - size * 0.5, y: frame.minY, width: size, height: size), area)
    }
}

struct Stroll {
    let start: CGPoint
    let goal: CGPoint
    let duration: Double
    let running: Bool
    var elapsed: Double = 0

    init(from here: CGRect, in area: CGRect, distance: CGFloat, running: Bool = false) {
        self.running = running
        let gap = min(12, max(0, area.width - here.width) / 3)
        let left = area.minX + gap
        let right = max(left, area.maxX - gap - here.width)
        var end = Layout.limit(here.minX + distance, left, right)
        if abs(end - here.minX) < min(110, abs(distance) * 0.75) {
            end = Layout.limit(here.minX - distance, left, right)
        }
        start = here.origin
        goal = .init(x: end.rounded(), y: (area.minY + 1).rounded())
        let length = hypot(goal.x - start.x, goal.y - start.y)
        duration = running ? max(0.65, length / max(here.width * 1.65, 270)) : max(1.2, length / max(here.width * 0.39, 72))
    }

    mutating func advance(_ dt: Double) -> (point: CGPoint, speed: Double, finished: Bool) {
        elapsed += max(0, min(dt, 0.08))
        let u = min(1.0, elapsed / duration)
        let t = u * u * (3.0 - 2.0 * u)
        let x = start.x + (goal.x - start.x) * t
        let y = start.y + (goal.y - start.y) * t
        let speed = u == 1 ? 0 : min(1, 7 * u * (1 - u)) * (running ? 1.0 : 0.44) * (goal.x > start.x ? 1 : -1)
        return (CGPoint(x: x.rounded(), y: y.rounded()), speed, u >= 1)
    }
}
