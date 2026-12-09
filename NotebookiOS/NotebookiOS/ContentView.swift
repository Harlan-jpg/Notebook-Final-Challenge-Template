import SwiftUI
import FirebaseAuth

/// Shows Home when signed in, otherwise Login/Register. Firebase keeps the
/// session in the keychain, so a signed-in user stays signed in after relaunch.
struct ContentView: View {
    @Environment(AuthSession.self) private var session
    @State private var showRegister = false

    var body: some View {
        Group {
            if let user = session.user {
                HomeView(user: user)
            } else if showRegister {
                RegisterView(onBackToLogin: { showRegister = false })
            } else {
                LoginView(onCreateAccount: { showRegister = true })
            }
        }
        .animation(.default, value: session.user?.uid)
        .animation(.default, value: showRegister)
    }
}
