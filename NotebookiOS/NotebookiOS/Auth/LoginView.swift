import SwiftUI

struct LoginView: View {
    let onCreateAccount: () -> Void
    @Environment(AuthSession.self) private var session
    @State private var email = ""
    @State private var password = ""
    @State private var error: String?
    @State private var loading = false

    var body: some View {
        VStack(spacing: 12) {
            AuthHeader(title: "Log in")
            EmailField(text: $email)
            PasswordField(title: "Password", text: $password)
            ErrorText(message: error)
            PrimaryButton(
                title: "Log in",
                loading: loading,
                disabled: email.isEmpty || password.isEmpty,
                action: logIn
            )
            Button("Don't have an account? Create one", action: onCreateAccount)
                .disabled(loading)
                .padding(.top, 8)
        }
        .padding(24)
    }

    private func logIn() {
        error = nil
        loading = true
        Task {
            do {
                // On success AuthSession updates and ContentView shows Home.
                try await session.signIn(
                    email: email.trimmingCharacters(in: .whitespaces), password: password)
            } catch {
                self.error = authErrorMessage(error)
                loading = false
            }
        }
    }
}
