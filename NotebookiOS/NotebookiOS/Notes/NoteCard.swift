import SwiftUI

/// One note in the grid: its title and a short preview of the content.
/// Reused for every note the API returns; tapping it opens the note.
struct NoteCard: View {
    let note: Note

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(note.title)
                .font(.subheadline.bold())
                .foregroundStyle(.primary)
                .lineLimit(2)
            if !note.preview.isEmpty {
                Text(note.preview)
                    .font(.footnote)
                    .foregroundStyle(Color(.label).opacity(0.8))
                    .lineLimit(4)
            }
        }
        .multilineTextAlignment(.leading)
        .frame(maxWidth: .infinity, alignment: .topLeading)
        .padding(14)
        .background(
            Color(.secondarySystemGroupedBackground),
            in: RoundedRectangle(cornerRadius: 14, style: .continuous))
        .shadow(color: .black.opacity(0.08), radius: 4, y: 2)
    }
}

#Preview {
    NoteCard(note: Note(
        id: "1", ownerId: "u", title: "Hello, World",
        content: "Hello, Everyone! This is the best note ever!",
        createdAt: "", updatedAt: ""))
    .padding()
    .background(Color(.systemGroupedBackground))
}
