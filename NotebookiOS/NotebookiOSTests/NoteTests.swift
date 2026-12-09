import Foundation
import Testing
@testable import NotebookiOS

/// Unit tests for the note model. To run them, add a Unit Testing Bundle
/// target named "NotebookiOSTests" (File > New > Target) that uses this
/// folder, then press Cmd+U.
struct NoteTests {
    private let json = """
        [{"id":"a1","ownerId":"u1","title":"Hello","content":"World","color":"yellow","pinned":true,
          "createdAt":"2026-12-09T10:00:00.000Z","updatedAt":"2026-12-09T10:00:00.000Z"},
         {"id":"b2","ownerId":"u1","title":"Step 3 note","content":"",
          "createdAt":"2026-12-09T09:00:00.000Z","updatedAt":"2026-12-09T11:00:00.000Z"}]
        """

    private func note(_ id: String, _ title: String, _ content: String, pinned: Bool = false) -> Note {
        Note(id: id, ownerId: "u", title: title, content: content, color: "gray", pinned: pinned,
             createdAt: "", updatedAt: "")
    }

    @Test func decodesColorAndPinned() throws {
        let notes = try JSONDecoder().decode([Note].self, from: Data(json.utf8))
        #expect(notes[0].colorName == "yellow")
        #expect(notes[0].isPinned)
    }

    @Test func step3NotesGetDefaults() throws {
        let notes = try JSONDecoder().decode([Note].self, from: Data(json.utf8))
        #expect(notes[1].colorName == "gray")
        #expect(!notes[1].isPinned)
    }

    @Test func sortsByMostRecentEdit() throws {
        let notes = try JSONDecoder().decode([Note].self, from: Data(json.utf8))
        #expect(notes.sortedByUpdated().map(\.id) == ["b2", "a1"])
    }

    @Test func requestBodyHasNoOwner() throws {
        let data = try JSONEncoder().encode(NoteInput(title: "T", content: "C", color: "pink", pinned: true))
        let object = try #require(JSONSerialization.jsonObject(with: data) as? [String: Any])
        #expect(Set(object.keys) == ["title", "content", "color", "pinned"])
        #expect(object["color"] as? String == "pink")
        #expect(object["pinned"] as? Bool == true)
    }

    @Test func pinBodySendsOnlyPinned() throws {
        let data = try JSONEncoder().encode(PinInput(pinned: false))
        let object = try #require(JSONSerialization.jsonObject(with: data) as? [String: Any])
        #expect(Set(object.keys) == ["pinned"])
    }

    @Test func hasTheFiveColoursInTheBrief() {
        #expect(NoteColor.all.map(\.name) == ["yellow", "blue", "green", "pink", "gray"])
    }

    @Test func searchMatchesTitleOrContentIgnoringCase() {
        let notes = [
            note("moab", "Trip to Moab", "Delicate Arch at sunrise.", pinned: true),
            note("check", "Final checklist", "Finish and test the API."),
            note("gift", "Gift ideas", "Coffee subscription"),
        ]
        #expect(notes.matching("moab").map(\.id) == ["moab"])
        #expect(notes.matching("api").map(\.id) == ["check"])
        #expect(notes.matching("COFFEE").map(\.id) == ["gift"])
        #expect(notes.matching("zebra").isEmpty)
        #expect(notes.matching("  ").count == 3)
    }

    @Test func previewKeepsShortContent() {
        #expect(note("1", "T", "  Short \n").preview == "Short")
    }

    @Test func previewCutsLongContent() {
        let preview = note("1", "T", String(repeating: "x", count: 500)).preview
        #expect(preview.count == Note.previewLength + 1)
        #expect(preview.hasSuffix("…"))
    }
}
