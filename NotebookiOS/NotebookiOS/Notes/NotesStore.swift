import FirebaseAuth
import Observation

/// Holds the signed-in user's notes for the notes screen. The editor reports
/// saves and deletes here so the grid updates without reloading.
@Observable
final class NotesStore {
    /// nil until the first load finishes.
    private(set) var notes: [Note]?
    private(set) var error: String?
    /// Ids of notes whose pin is being saved.
    private(set) var pinning: Set<String> = []

    func load(user: User) async {
        do {
            notes = try await NotebookAPI.listNotes(user: user)
            error = nil
        } catch {
            self.error = error.userMessage
        }
    }

    /// Clears a failed first load so the spinner shows while retrying.
    func resetError() {
        error = nil
    }

    func saved(_ note: Note) {
        notes = ([note] + (notes ?? []).filter { $0.id != note.id }).sortedByUpdated()
    }

    func deleted(id: String) {
        notes?.removeAll { $0.id == id }
    }

    /// Pins or unpins from a card. The card moves section right away; if
    /// saving fails it moves back and the error is shown.
    func togglePin(_ note: Note, user: User) async {
        let pinned = !note.isPinned
        setPinned(pinned, for: note.id)
        pinning.insert(note.id)
        defer { pinning.remove(note.id) }
        do {
            let updated = try await NotebookAPI.setPinned(user: user, id: note.id, pinned: pinned)
            saved(updated)
            error = nil
        } catch {
            setPinned(note.isPinned, for: note.id)
            self.error = error.userMessage
        }
    }

    private func setPinned(_ pinned: Bool, for id: String) {
        guard let index = notes?.firstIndex(where: { $0.id == id }) else { return }
        notes?[index].pinned = pinned
    }
}
