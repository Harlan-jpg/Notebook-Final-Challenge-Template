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
        VStack(spacing: 16) {
            AuthHeader(title: "Create account", subtitle: "Create an account to save your notes.")
            FieldGroup {
                EmailField(text: $email)
                FieldDivider()
                PasswordField(title: "Password", text: $password, contentType: .newPassword)
                FieldDivider()
                PasswordField(title: "Confirm password", text: $confirm, contentType: .newPassword)
            }
            ErrorText(message: error)
            PrimaryButton(title: "Create account", loading: loading, action: register)
            LinkButton(title: "Back to log in", action: onBackToLogin)
                .disabled(loading)
        }
        .modifier(AuthBackground())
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
