import FirebaseAuth
import Foundation

/// Calls notebook-nest with the user's Firebase ID token.
/// The Simulator shares the Mac's network, so localhost reaches the API there.
enum NotebookAPI {
    static let baseURL = URL(string: "http://localhost:3000")!

    /// GET /authed: returns "<status>: <body>" for display.
    static func checkAuthed(user: User) async -> String {
        do {
            let token = try await user.getIDToken()
            var request = URLRequest(url: baseURL.appending(path: "authed"))
            request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
            let (data, response) = try await URLSession.shared.data(for: request)
            let status = (response as? HTTPURLResponse)?.statusCode ?? 0
            return "\(status): \(String(decoding: data, as: UTF8.self))"
        } catch {
            return "Could not reach the API: \(error.localizedDescription)"
        }
    }
}
