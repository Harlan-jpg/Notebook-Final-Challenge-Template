import FirebaseAuth
import SwiftUI

struct HomeView: View {
    let user: User
    @Environment(AuthSession.self) private var session
    @State private var apiResult: String?
    @State private var calling = false

    var body: some View {
        VStack(spacing: 12) {
            Text("Pocket Notebook").font(.largeTitle.bold())
            Text("Signed in as").foregroundStyle(.secondary)
            Text(user.email ?? "").font(.headline)

            // Temporary: checks the API accepts our ID token (Step #2.5).
            Button {
                calling = true
                Task {
                    apiResult = await NotebookAPI.checkAuthed(user: user)
                    calling = false
                }
            } label: {
                Text(calling ? "Calling API…" : "Test protected API").frame(maxWidth: .infinity)
            }
            .buttonStyle(.bordered)
            .disabled(calling)
            .padding(.top, 16)

            if let apiResult {
                Text(apiResult).font(.footnote).foregroundStyle(.secondary)
            }

            Button("Log out", role: .destructive) { session.signOut() }
                .buttonStyle(.borderedProminent)
                .padding(.top, 8)
        }
        .padding(24)
    }
}
