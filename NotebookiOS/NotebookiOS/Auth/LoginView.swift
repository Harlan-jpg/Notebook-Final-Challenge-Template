import SwiftUI

struct LoginView: View {
    let onCreateAccount: () -> Void
    @Environment(AuthSession.self) private var session
    @State private var email = ""
    @State private var password = ""
    @State private var error: String?
    @State private var loading = false

    var body: some View {
        VStack(spacing: 16) {
            AuthHeader(title: "Pocket Notebook", subtitle: "Log in to see your notes.")
            FieldGroup {
                EmailField(text: $email)
                FieldDivider()
                PasswordField(title: "Password", text: $password)
            }
            ErrorText(message: error)
            PrimaryButton(title: "Log in", loading: loading, action: logIn)
            LinkButton(title: "Create account", action: onCreateAccount)
                .disabled(loading)
        }
        .modifier(AuthBackground())
    }

    private func logIn() {
        let trimmed = email.trimmingCharacters(in: .whitespaces)
        guard !trimmed.isEmpty, !password.isEmpty else {
            error = "Enter your email and password."
            return
        }
        error = nil
        loading = true
        Task {
            do {
                // On success AuthSession updates and ContentView shows Home.
                try await session.signIn(email: trimmed, password: password)
            } catch {
                self.error = authErrorMessage(error)
                loading = false
            }
        }
    }
}
