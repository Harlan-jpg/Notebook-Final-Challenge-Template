import FirebaseCore
import SwiftData
import SwiftUI

@main
struct NotebookiOSApp: App {
    @State private var session: AuthSession

    init() {
        // Reads GoogleService-Info.plist (added to the NotebookiOS target).
        FirebaseApp.configure()
        _session = State(initialValue: AuthSession())
    }

    var body: some Scene {
        WindowGroup {
            ContentView()
                .environment(session)
        }
        .modelContainer(for: Item.self)
    }
}
