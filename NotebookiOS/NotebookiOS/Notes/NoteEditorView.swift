import FirebaseAuth
import SwiftUI

/// Create a note (.new) or edit an existing one, which is loaded from the API
/// first. Saving or deleting updates the store, so the grid changes at once.
struct NoteEditorView: View {
    let user: User
    let route: EditorRoute
    let store: NotesStore

    @Environment(\.dismiss) private var dismiss
    @State private var note: Note?
    @State private var title = ""
    @State private var content = ""
    @State private var color = Note.defaultColor
    @State private var pinned = false
    @State private var loading: Bool
    @State private var loadError: String?
    @State private var error: String?
    @State private var saving = false
    @State private var deleting = false
    @State private var confirmingDelete = false
    @FocusState private var titleFocused: Bool

    init(user: User, route: EditorRoute, store: NotesStore) {
        self.user = user
        self.route = route
        self.store = store
        // An existing note shows a spinner until it has loaded.
        _loading = State(initialValue: route != .new)
    }

    private var busy: Bool { saving || deleting }

    private var canSave: Bool {
        let changed = note.map {
            title != $0.title || content != $0.content || color != $0.colorName || pinned != $0.isPinned
        } ?? true
        return !title.trimmingCharacters(in: .whitespaces).isEmpty
            && changed && !busy && !loading && loadError == nil
    }

    var body: some View {
        Group {
            if loading {
                ProgressView().frame(maxWidth: .infinity, maxHeight: .infinity)
            } else if let loadError {
                ContentUnavailableView(
                    "Couldn't open this note",
                    systemImage: "exclamationmark.triangle",
                    description: Text(loadError))
            } else {
                editor
            }
        }
        // The editor takes on the note's colour, and changes as a new one is picked.
        .background(NoteColor.background(for: color).ignoresSafeArea())
        .animation(.easeInOut(duration: 0.2), value: color)
        .navigationBarBackButtonHidden()
        .toolbar {
            ToolbarItem(placement: .topBarLeading) {
                Button {
                    dismiss()
                } label: {
                    Image(systemName: "chevron.left")
                }
                .accessibilityLabel("Back to notes")
                .disabled(busy)
            }
            if note != nil {
                ToolbarItem(placement: .topBarTrailing) {
                    Button(role: .destructive) {
                        confirmingDelete = true
                    } label: {
                        Image(systemName: "trash")
                    }
                    .accessibilityLabel("Delete note")
                    .disabled(busy)
                }
            }
            ToolbarItem(placement: .topBarTrailing) {
                Button {
                    Task { await save() }
                } label: {
                    if saving { ProgressView() } else { Text("Save").fontWeight(.semibold) }
                }
                .disabled(!canSave)
            }
        }
        .alert("Delete this note?", isPresented: $confirmingDelete) {
            Button("Delete", role: .destructive) { Task { await delete() } }
            Button("Cancel", role: .cancel) {}
        } message: {
            Text("This permanently removes the note from all of your devices.")
        }
        .task { await load() }
    }

    private var editor: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 12) {
                TextField("Title", text: $title)
                    .font(.largeTitle.bold())
                    .focused($titleFocused)
                    .onChange(of: title) { _, newValue in
                        if newValue.count > 200 { title = String(newValue.prefix(200)) }
                    }
                ErrorText(message: error)
                TextField("Start writing…", text: $content, axis: .vertical)
                    .font(.body)
            }
            .padding(.horizontal, 20)
            .padding(.top, 8)
        }
        .scrollDismissesKeyboard(.interactively)
        .safeAreaInset(edge: .bottom) { settingsPanel }
    }

    /// Colour and pin settings in a panel at the bottom, as in the design.
    private var settingsPanel: some View {
        VStack(spacing: 0) {
            HStack {
                Text("Color")
                Spacer()
                NoteColorPicker(selection: $color)
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 12)
            Divider().padding(.leading, 16)
            Toggle("Pinned", isOn: $pinned)
                .tint(Color.brand)
                .padding(.horizontal, 16)
                .padding(.vertical, 10)
        }
        .disabled(busy)
        .background(Color.white.opacity(0.85), in: RoundedRectangle(cornerRadius: 18, style: .continuous))
        .padding(.horizontal, 16)
        .padding(.bottom, 8)
    }

    private func load() async {
        guard case .edit(let id) = route else {
            titleFocused = true
            return
        }
        guard note == nil else { return }  // already loaded
        do {
            let loaded = try await NotebookAPI.getNote(user: user, id: id)
            note = loaded
            title = loaded.title
            content = loaded.content
            color = loaded.colorName
            pinned = loaded.isPinned
        } catch {
            loadError = error.userMessage
        }
        loading = false
    }

    private func save() async {
        error = nil
        saving = true
        let trimmed = title.trimmingCharacters(in: .whitespaces)
        do {
            let saved: Note
            if let note {
                saved = try await NotebookAPI.updateNote(
                    user: user, id: note.id, title: trimmed, content: content, color: color, pinned: pinned)
            } else {
                saved = try await NotebookAPI.createNote(
                    user: user, title: trimmed, content: content, color: color, pinned: pinned)
            }
            store.saved(saved)
            dismiss()
        } catch {
            self.error = error.userMessage
            saving = false
        }
    }

    private func delete() async {
        guard let note else { return }
        deleting = true
        do {
            try await NotebookAPI.deleteNote(user: user, id: note.id)
            store.deleted(id: note.id)
            dismiss()
        } catch {
            self.error = error.userMessage
            deleting = false
        }
    }
}
