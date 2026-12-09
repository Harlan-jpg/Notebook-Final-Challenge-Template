import SwiftUI

/// One note in the grid: its colour, title, a short preview and a pin button.
/// The same card is used in the Pinned and Notes sections.
struct NoteCard: View {
    let note: Note
    var pinBusy = false
    let onTogglePin: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack(alignment: .top, spacing: 4) {
                Text(note.title)
                    .font(.subheadline.bold())
                    .foregroundStyle(Color.black.opacity(0.88))
                    .lineLimit(2)
                    .frame(maxWidth: .infinity, alignment: .leading)
                PinButton(pinned: note.isPinned, action: onTogglePin)
                    .disabled(pinBusy)
            }
            if !note.preview.isEmpty {
                Text(note.preview)
                    .font(.footnote)
                    .foregroundStyle(Color.black.opacity(0.72))
                    .lineLimit(4)
            }
        }
        .multilineTextAlignment(.leading)
        .frame(maxWidth: .infinity, alignment: .topLeading)
        .padding(14)
        .background(
            NoteColor.background(for: note.colorName),
            in: RoundedRectangle(cornerRadius: 14, style: .continuous))
        .shadow(color: .black.opacity(0.08), radius: 4, y: 2)
    }
}

/// Push-pin button: filled when pinned, outlined when not.
struct PinButton: View {
    let pinned: Bool
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Image(systemName: pinned ? "pin.fill" : "pin")
                .font(.footnote)
                .foregroundStyle(Color.black.opacity(0.85))
                .frame(width: 28, height: 28)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(pinned ? "Unpin note" : "Pin note")
    }
}

#Preview {
    NoteCard(
        note: Note(
            id: "1", ownerId: "u", title: "Trip to Moab",
            content: "Delicate Arch at sunrise, then Corona Arch trail.",
            color: "blue", pinned: true, createdAt: "", updatedAt: ""),
        onTogglePin: {}
    )
    .frame(width: 180)
    .padding()
    .background(Color(.systemGroupedBackground))
}
