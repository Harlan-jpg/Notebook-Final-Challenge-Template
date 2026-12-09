import FirebaseAuth
import SwiftUI

/// Where the editor was opened from: a new note, or an existing one by id.
enum EditorRoute: Hashable {
    case new
    case edit(id: String)
}

/// The main Pocket Notebook screen: the signed-in user's notes in a grid.
/// Opening a note or tapping + pushes NoteEditorView.
struct HomeView: View {
    let user: User
    @Environment(AuthSession.self) private var session
    @State private var store = NotesStore()
    @State private var path: [EditorRoute] = []
    @State private var query = ""

    // Adaptive columns: 2 on an iPhone, more on wider screens. Cards in a row
    // line up at the top and keep their own height.
    private let columns = [GridItem(.adaptive(minimum: 150), spacing: 12, alignment: .top)]

    var body: some View {
        NavigationStack(path: $path) {
            content
                .background(Color(.systemGroupedBackground))
                .navigationTitle("Notes")
                .toolbar {
                    ToolbarItem(placement: .topBarTrailing) {
                        // "•••" menu holding Log out, as in the design.
                        Menu {
                            Button("Log out", systemImage: "rectangle.portrait.and.arrow.right") {
                                session.signOut()
                            }
                        } label: {
                            Image(systemName: "ellipsis")
                        }
                        .accessibilityLabel("More")
                    }
                    ToolbarItem(placement: .topBarTrailing) {
                        Button {
                            path.append(.new)
                        } label: {
                            Image(systemName: "plus")
                        }
                        .accessibilityLabel("New note")
                    }
                }
                // Search runs on the notes already loaded, as the user types.
                .searchable(
                    text: $query,
                    placement: .navigationBarDrawer(displayMode: .always),
                    prompt: "Search")
                .navigationDestination(for: EditorRoute.self) { route in
                    NoteEditorView(user: user, route: route, store: store)
                }
        }
        .tint(Color.brand)
        .task { await store.load(user: user) }
    }

    @ViewBuilder
    private var content: some View {
        if let notes = store.notes {
            let matches = notes.matching(query)
            if !notes.isEmpty && matches.isEmpty {
                ContentUnavailableView.search(text: query.trimmingCharacters(in: .whitespaces))
            } else {
                ScrollView {
                    if let error = store.error {
                        // A refresh or pin failed: keep the notes we have, plus the error.
                        ErrorText(message: error).padding(.horizontal)
                    }
                    if notes.isEmpty {
                        emptyState
                    } else {
                        if !query.trimmingCharacters(in: .whitespaces).isEmpty {
                            Text("\(matches.count) matching \(matches.count == 1 ? "note" : "notes")")
                                .font(.footnote)
                                .foregroundStyle(.secondary)
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .padding(.horizontal, 16)
                        }
                        // Each match stays in its own section; Pinned is hidden when empty.
                        section("Pinned", matches.filter(\.isPinned))
                        section("Notes", matches.filter { !$0.isPinned })
                    }
                }
                .refreshable { await store.load(user: user) }
            }
        } else if let error = store.error {
            ContentUnavailableView {
                Label("Couldn't load your notes", systemImage: "exclamationmark.triangle")
            } description: {
                Text(error)
            } actions: {
                Button("Try again") {
                    store.resetError()
                    Task { await store.load(user: user) }
                }
                .buttonStyle(.borderedProminent)
            }
        } else {
            ProgressView()
                .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
    }

    /// A heading and its cards, or nothing at all when `notes` is empty.
    @ViewBuilder
    private func section(_ title: String, _ notes: [Note]) -> some View {
        if !notes.isEmpty {
            SectionLabel(title: title)
            LazyVGrid(columns: columns, spacing: 12) {
                ForEach(notes) { note in
                    NoteCard(note: note, pinBusy: store.pinning.contains(note.id)) {
                        Task { await store.togglePin(note, user: user) }
                    }
                    // The pin button handles its own taps; anywhere else opens the note.
                    .contentShape(RoundedRectangle(cornerRadius: 14))
                    .onTapGesture { path.append(.edit(id: note.id)) }
                    .accessibilityAddTraits(.isButton)
                    .accessibilityAction(named: "Open") { path.append(.edit(id: note.id)) }
                }
            }
            .padding(.horizontal, 16)
            .padding(.bottom, 20)
        }
    }

    private var emptyState: some View {
        VStack(spacing: 8) {
            Text("No notes yet").font(.headline)
            Text("Create your first note to get started.")
                .foregroundStyle(.secondary)
            Button("New note") { path.append(.new) }
                .buttonStyle(.borderedProminent)
                .padding(.top, 8)
        }
        .multilineTextAlignment(.center)
        .frame(maxWidth: .infinity)
        .padding(.top, 80)
        .padding(.horizontal, 32)
    }
}

/// Small grey uppercase heading above a group of notes.
struct SectionLabel: View {
    let title: String

    var body: some View {
        Text(title.uppercased())
            .font(.caption.weight(.semibold))
            .foregroundStyle(.secondary)
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(.horizontal, 16)
            .padding(.top, 4)
    }
}
