import Foundation

/// A note as notebook-nest returns it. Dates stay as ISO-8601 strings, which
/// also sort correctly as text.
struct Note: Codable, Identifiable, Hashable {
    let id: String
    let ownerId: String
    var title: String
    var content: String
    /// Optional so Step #3 notes saved without these fields still decode;
    /// use `colorName` and `isPinned`, which fill in the defaults.
    var color: String?
    var pinned: Bool?
    let createdAt: String
    var updatedAt: String

    /// Colour of a new note until one is picked; the API uses the same default.
    static let defaultColor = "gray"

    var colorName: String { color ?? Note.defaultColor }
    var isPinned: Bool { pinned ?? false }
}

/// Body of POST /notes and PATCH /notes/:id. There is no owner field: the API
/// takes the owner from the signed-in user's token.
struct NoteInput: Encodable {
    let title: String
    let content: String
    let color: String
    let pinned: Bool
}

/// Body that pins or unpins a note and changes nothing else.
struct PinInput: Encodable {
    let pinned: Bool
}

extension Array where Element == Note {
    /// Newest edit first, matching the order the API returns.
    func sortedByUpdated() -> [Note] {
        sorted { $0.updatedAt > $1.updatedAt }
    }

    /// Notes whose title or content contains `query`, ignoring case.
    /// A blank query returns every note.
    func matching(_ query: String) -> [Note] {
        let q = query.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !q.isEmpty else { return self }
        return filter {
            $0.title.localizedCaseInsensitiveContains(q) || $0.content.localizedCaseInsensitiveContains(q)
        }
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
