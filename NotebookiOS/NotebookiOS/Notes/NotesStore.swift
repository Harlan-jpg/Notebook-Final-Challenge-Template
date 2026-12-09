import FirebaseAuth
import Observation

/// Holds the signed-in user's notes for the notes screen. The editor reports
/// saves and deletes here so the grid updates without reloading.
@Observable
final class NotesStore {
    /// nil until the first load finishes.
    private(set) var notes: [Note]?
    private(set) var error: String?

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
}
