import Foundation

/// A note as notebook-nest returns it. Dates stay as ISO-8601 strings, which
/// also sort correctly as text.
struct Note: Codable, Identifiable, Hashable {
    let id: String
    let ownerId: String
    var title: String
    var content: String
    let createdAt: String
    var updatedAt: String
}

/// Body of POST /notes and PATCH /notes/:id. There is no owner field: the API
/// takes the owner from the signed-in user's token.
struct NoteInput: Encodable {
    let title: String
    let content: String
}

extension Array where Element == Note {
    /// Newest edit first, matching the order the API returns.
    func sortedByUpdated() -> [Note] {
        sorted { $0.updatedAt > $1.updatedAt }
    }
}

extension Note {
    /// Longest preview shown on a card; lineLimit also clamps it.
    static let previewLength = 200

    /// The start of the content, cut with an ellipsis when it is long.
    var preview: String {
        let text = content.trimmingCharacters(in: .whitespacesAndNewlines)
        guard text.count > Note.previewLength else { return text }
        let cut = text.prefix(Note.previewLength).trimmingCharacters(in: .whitespaces)
        return cut + "…"
    }
}
