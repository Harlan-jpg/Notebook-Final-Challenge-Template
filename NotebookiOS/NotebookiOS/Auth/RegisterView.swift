import SwiftUI

struct RegisterView: View {
    let onBackToLogin: () -> Void
    @Environment(AuthSession.self) private var session
    @State private var email = ""
    @State private var password = ""
    @State private var confirm = ""
    @State private var error: String?
    @State private var loading = false

    var body: some View {
        VStack(spacing: 12) {
            AuthHeader(title: "Create account")
            EmailField(text: $email)
            PasswordField(title: "Password", text: $password, contentType: .newPassword)
            PasswordField(title: "Confirm password", text: $confirm, contentType: .newPassword)
            ErrorText(message: error)
            PrimaryButton(title: "Create account", loading: loading, action: register)
            Button("Already have an account? Back to log in", action: onBackToLogin)
                .disabled(loading)
                .padding(.top, 8)
        }
        .padding(24)
    }

    private func validate() -> String? {
        let trimmed = email.trimmingCharacters(in: .whitespaces)
        if trimmed.range(of: #"^[^\s@]+@[^\s@]+\.[^\s@]+$"#, options: .regularExpression) == nil {
            return "Enter a valid email address."
        }
        if password.count < 6 { return "Password must be at least 6 characters." }
        if password != confirm { return "Passwords don't match." }
        return nil
    }

    private func register() {
        error = validate()
        guard error == nil else { return }
        loading = true
        Task {
            do {
                try await session.register(
                    email: email.trimmingCharacters(in: .whitespaces), password: password)
            } catch {
                self.error = authErrorMessage(error)
                loading = false
            }
        }
    }
}
