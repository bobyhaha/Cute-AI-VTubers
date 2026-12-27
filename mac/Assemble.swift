import Foundation

let arguments = CommandLine.arguments
let namesURL = URL(fileURLWithPath: arguments[1])
let cast = try JSONDecoder().decode([String].self, from: Data(contentsOf: namesURL))
precondition(!cast.isEmpty && cast.allSatisfy { !$0.isEmpty })
print("Cast:", cast.joined(separator: ", "))
if arguments.count > 2 {
    let dir = URL(fileURLWithPath: arguments[2], isDirectory: true)
    func chunk(_ id: String, _ bytes: Data) -> Data {
        var length = UInt32(8 + bytes.count).bigEndian
        return Data(id.utf8) + Data(bytes: &length, count: 4) + bytes
    }
    var entries = Data()
    for (size, native, retina) in [(16,"icp4","ic11"), (32,"icp5","ic12"), (128,"ic07","ic13"), (256,"ic08","ic14"), (512,"ic09","ic10")] {
        for (id,suffix) in [(native,""),(retina,"@2x")] {
            let filename = "icon_\(size)x\(size)\(suffix).png"
            let data = try Data(contentsOf: dir.appendingPathComponent(filename))
            let expected = size * (suffix.isEmpty ? 1 : 2)
            precondition(data.prefix(8) == Data([137,80,78,71,13,10,26,10]))
            for off in [16,20] {
                let value = data[off ..< off+4].reduce(0) { $0 * 256 + Int($1) }
                precondition(value == expected, "Incorrect icon size")
            }
            entries.append(chunk(id, data))
        }
    }
    try chunk("icns",entries).write(to: URL(fileURLWithPath: arguments[3]), options: .atomic)
}
