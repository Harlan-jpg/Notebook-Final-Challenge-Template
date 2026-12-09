import Foundation
import Testing
@testable import NotebookiOS

/// Unit tests for the note model. To run them, add a Unit Testing Bundle
/// target named "NotebookiOSTests" (File > New > Target) that uses this
/// folder, then press Cmd+U.
struct NoteTests {
    private let json = """
        [{"id":"a1","ownerId":"u1","title":"Hello","content":"World",
          "createdAt":"2026-12-09T10:00:00.000Z","updatedAt":"2026-12-09T10:00:00.000Z"},
         {"id":"b2","ownerId":"u1","title":"Later","content":"",
          "createdAt":"2026-12-09T09:00:00.000Z","updatedAt":"2026-12-09T11:00:00.000Z"}]
        """

    @Test func decodesNotesFromTheAPI() throws {
        let notes = try JSONDecoder().decode([Note].self, from: Data(json.utf8))
        #expect(notes.count == 2)
        #expect(notes[0].title == "Hello")
        #expect(notes[0].content == "World")
    }

    @Test func sortsByMostRecentEdit() throws {
        let notes = try JSONDecoder().decode([Note].self, from: Data(json.utf8))
        #expect(notes.sortedByUpdated().map(\.id) == ["b2", "a1"])
    }

    @Test func requestBodyHasNoOwner() throws {
        let data = try JSONEncoder().encode(NoteInput(title: "T", content: "C"))
        let object = try #require(JSONSerialization.jsonObject(with: data) as? [String: String])
        #expect(object == ["title": "T", "content": "C"])
    }

    @Test func previewKeepsShortContent() {
        let note = Note(id: "1", ownerId: "u", title: "T", content: "  Short \n", createdAt: "", updatedAt: "")
        #expect(note.preview == "Short")
    }

    @Test func previewCutsLongContent() {
        let note = Note(id: "1", ownerId: "u", title: "T", content: String(repeating: "x", count: 500),
                        createdAt: "", updatedAt: "")
        #expect(note.preview.count == Note.previewLength + 1)
        #expect(note.preview.hasSuffix("…"))
    }
}
