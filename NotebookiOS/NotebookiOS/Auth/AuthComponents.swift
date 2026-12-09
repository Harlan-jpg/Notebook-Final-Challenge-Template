import SwiftUI

extension Color {
    /// Pocket Notebook brand blue (docs-assets/Images/pocket-notebook-logo.svg).
    static let brand = Color(red: 0x3B / 255, green: 0x4B / 255, blue: 0xD8 / 255)
}

/// The blue rounded square with the notebook mark, as in the design.
struct AppMark: View {
    var size: CGFloat = 64

    var body: some View {
        RoundedRectangle(cornerRadius: size / 4, style: .continuous)
            .fill(Color.brand)
            .frame(width: size, height: size)
            .overlay(
                Image("NotebookMark")
                    .resizable()
                    .scaledToFit()
                    .frame(width: size * 0.55, height: size * 0.55)
            )
            .accessibilityLabel("Pocket Notebook")
    }
}

struct AuthHeader: View {
    let title: String
    let subtitle: String

    var body: some View {
        VStack(spacing: 8) {
            AppMark()
                .padding(.bottom, 8)
            Text(title).font(.title.bold())
            Text(subtitle).foregroundStyle(.secondary)
        }
        .padding(.bottom, 16)
    }
}

/// White rounded box holding the inputs, with dividers between them.
struct FieldGroup<Content: View>: View {
    @ViewBuilder let content: Content

    var body: some View {
        VStack(spacing: 0) { content }
            .background(
                Color(.secondarySystemGroupedBackground),
                in: RoundedRectangle(cornerRadius: 12, style: .continuous))
    }
}

struct FieldDivider: View {
    var body: some View {
        Divider().padding(.leading, 16)
    }
}

struct EmailField: View {
    @Binding var text: String

    var body: some View {
        TextField("Email address", text: $text)
            .textContentType(.emailAddress)
            .keyboardType(.emailAddress)
            .textInputAutocapitalization(.never)
            .autocorrectionDisabled()
            .padding(16)
    }
}

/// Password input with a show/hide (eye) toggle.
struct PasswordField: View {
    let title: String
    @Binding var text: String
    var contentType: UITextContentType = .password
    @State private var visible = false

    var body: some View {
        HStack {
            Group {
                if visible {
                    TextField(title, text: $text)
                } else {
                    SecureField(title, text: $text)
                }
            }
            .textContentType(contentType)
            .textInputAutocapitalization(.never)
            .autocorrectionDisabled()

            Button {
                visible.toggle()
            } label: {
                Image(systemName: visible ? "eye.slash" : "eye")
            }
            .buttonStyle(.plain)
            .foregroundStyle(.secondary)
            .accessibilityLabel(visible ? "Hide password" : "Show password")
        }
        .padding(16)
    }
}

struct PrimaryButton: View {
    let title: String
    let loading: Bool
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            ZStack {
                Text(title).fontWeight(.semibold).opacity(loading ? 0 : 1)
                if loading { ProgressView().tint(.white) }
            }
            .foregroundStyle(.white)
            .frame(maxWidth: .infinity, minHeight: 50)
            .background(Color.brand, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
        }
        .disabled(loading)
    }
}

struct LinkButton: View {
    let title: String
    let action: () -> Void

    var body: some View {
        Button(title, action: action)
            .foregroundStyle(Color.brand)
            .padding(.top, 8)
    }
}

struct ErrorText: View {
    let message: String?

    var body: some View {
        if let message {
            Text(message)
                .font(.footnote)
                .foregroundStyle(.red)
                .frame(maxWidth: .infinity, alignment: .leading)
        }
    }
}

/// Grey grouped background used behind the auth screens.
struct AuthBackground: ViewModifier {
    func body(content: Content) -> some View {
        content
            .padding(24)
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background(Color(.systemGroupedBackground))
    }
}
