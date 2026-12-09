import SwiftUI

/// A note colour: the name the API stores, a label, and the background colour.
struct NoteColor: Identifiable, Hashable {
    let name: String
    let label: String
    let background: Color

    var id: String { name }

    /// The five note colours. Names and hex values match the API, web and Android.
    static let all: [NoteColor] = [
        NoteColor(name: "yellow", label: "Yellow", background: Color(hex: 0xFCEDB0)),
        NoteColor(name: "blue", label: "Blue", background: Color(hex: 0xCDE1FA)),
        NoteColor(name: "green", label: "Green", background: Color(hex: 0xCFF0DC)),
        NoteColor(name: "pink", label: "Pink", background: Color(hex: 0xFAD3E1)),
        NoteColor(name: "gray", label: "Gray", background: Color(hex: 0xE4E5E9)),
    ]

    /// The background for a colour name; unknown names get the default colour.
    static func background(for name: String) -> Color {
        (all.first { $0.name == name } ?? all.first { $0.name == Note.defaultColor }!).background
    }
}

extension Color {
    /// A colour from a 0xRRGGBB literal.
    init(hex: UInt32) {
        self.init(
            red: Double((hex >> 16) & 0xFF) / 255,
            green: Double((hex >> 8) & 0xFF) / 255,
            blue: Double(hex & 0xFF) / 255)
    }
}

/// Round swatches for the five note colours; the chosen one has a dark ring.
struct NoteColorPicker: View {
    @Binding var selection: String

    var body: some View {
        HStack(spacing: 8) {
            ForEach(NoteColor.all) { option in
                let selected = option.name == selection
                Button {
                    selection = option.name
                } label: {
                    Circle()
                        .fill(option.background)
                        .frame(width: 30, height: 30)
                        .overlay(
                            Circle().strokeBorder(
                                selected ? Color.primary : Color.black.opacity(0.15),
                                lineWidth: selected ? 2.5 : 1))
                }
                .buttonStyle(.plain)
                .accessibilityLabel(option.label)
                .accessibilityAddTraits(selected ? .isSelected : [])
            }
        }
    }
}
