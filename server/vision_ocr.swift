import Foundation
import Vision
import AppKit

struct OcrBox: Codable {
    let text: String
    let confidence: Float
    let x: Double
    let y: Double
    let width: Double
    let height: Double
}

struct OcrResult: Codable {
    let width: Int
    let height: Int
    let boxes: [OcrBox]
}

func main() {
    let args = CommandLine.arguments
    guard args.count >= 2 else {
        fputs("Usage: vision_ocr <image_path> [lang1,lang2,...]\n", stderr)
        exit(1)
    }

    let imagePath = args[1]
    let langs: [String] = args.count >= 3
        ? args[2].split(separator: ",").map { String($0) }
        : ["zh-Hans", "en-US", "ja-JP", "ko-KR"]

    let url = URL(fileURLWithPath: imagePath)
    guard let image = NSImage(contentsOf: url),
          let cgImage = image.cgImage(forProposedRect: nil, context: nil, hints: nil) else {
        fputs("Failed to load image at \(imagePath)\n", stderr)
        exit(2)
    }

    let pixelWidth = cgImage.width
    let pixelHeight = cgImage.height

    let request = VNRecognizeTextRequest()
    request.recognitionLevel = .accurate
    request.usesLanguageCorrection = true
    request.recognitionLanguages = langs
    if #available(macOS 13.0, *) {
        request.automaticallyDetectsLanguage = true
    }

    let handler = VNImageRequestHandler(cgImage: cgImage, options: [:])
    do {
        try handler.perform([request])
    } catch {
        fputs("Vision OCR failed: \(error.localizedDescription)\n", stderr)
        exit(3)
    }

    let observations = request.results ?? []
    var boxes: [OcrBox] = []

    for obs in observations {
        guard let candidate = obs.topCandidates(1).first else { continue }
        let text = candidate.string.trimmingCharacters(in: .whitespacesAndNewlines)
        if text.isEmpty { continue }

        // Vision boundingBox uses bottom-left origin; convert to top-left normalized [0, 1].
        let rect = obs.boundingBox
        let topY = 1.0 - rect.origin.y - rect.size.height
        boxes.append(OcrBox(
            text: text,
            confidence: candidate.confidence,
            x: Double(rect.origin.x),
            y: Double(topY),
            width: Double(rect.size.width),
            height: Double(rect.size.height)
        ))
    }

    // Sort top-to-bottom, then left-to-right for natural reading order.
    boxes.sort { a, b in
        if abs(a.y - b.y) > min(a.height, b.height) * 0.5 {
            return a.y < b.y
        }
        return a.x < b.x
    }

    let output = OcrResult(width: pixelWidth, height: pixelHeight, boxes: boxes)
    let encoder = JSONEncoder()
    if let data = try? encoder.encode(output),
       let jsonStr = String(data: data, encoding: .utf8) {
        print(jsonStr)
    } else {
        fputs("Failed to encode OCR JSON\n", stderr)
        exit(4)
    }
}

main()
