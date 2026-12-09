import FirebaseAuth
import Foundation

/// A failed API call, with a message that can be shown to the user.
struct APIError: LocalizedError {
    let status: Int
    let message: String

    var errorDescription: String? { message }
}

/// Calls the notes endpoints of notebook-nest with the user's Firebase ID token.
/// The Simulator shares the Mac's network, so localhost reaches the API there.
enum NotebookAPI {
    static let baseURL = URL(string: "http://localhost:3000")!

    static func listNotes(user: User) async throws -> [Note] {
        try await decode(send(user, path: "notes"))
    }

    static func getNote(user: User, id: String) async throws -> Note {
        try await decode(send(user, path: "notes/\(id)"))
    }

    static func createNote(
        user: User, title: String, content: String, color: String, pinned: Bool
    ) async throws -> Note {
        let body = try JSONEncoder().encode(
            NoteInput(title: title, content: content, color: color, pinned: pinned))
        return try await decode(send(user, path: "notes", method: "POST", body: body))
    }

    static func updateNote(
        user: User, id: String, title: String, content: String, color: String, pinned: Bool
    ) async throws -> Note {
        let body = try JSONEncoder().encode(
            NoteInput(title: title, content: content, color: color, pinned: pinned))
        return try await decode(send(user, path: "notes/\(id)", method: "PATCH", body: body))
    }

    /// Pins or unpins a note; only "pinned" is sent, so nothing else changes.
    static func setPinned(user: User, id: String, pinned: Bool) async throws -> Note {
        let body = try JSONEncoder().encode(PinInput(pinned: pinned))
        return try await decode(send(user, path: "notes/\(id)", method: "PATCH", body: body))
    }

    static func deleteNote(user: User, id: String) async throws {
        _ = try await send(user, path: "notes/\(id)", method: "DELETE")
    }

    // MARK: - Helpers

    private static func decode<T: Decodable>(_ data: Data) throws -> T {
        do {
            return try JSONDecoder().decode(T.self, from: data)
        } catch {
            throw APIError(status: 0, message: "The server sent a response the app couldn't read.")
        }
    }

    /// Sends one request and returns the response body, or throws APIError.
    private static func send(
        _ user: User, path: String, method: String = "GET", body: Data? = nil
    ) async throws -> Data {
        let token: String
        do {
            token = try await user.getIDToken()
        } catch {
            throw APIError(status: 401, message: "Your session has expired. Please log in again.")
        }

        var request = URLRequest(url: baseURL.appending(path: path))
        request.httpMethod = method
        request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        if let body {
            request.httpBody = body
            request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        }

        let result: (Data, URLResponse)
        do {
            result = try await URLSession.shared.data(for: request)
        } catch {
            throw APIError(status: 0, message: "Could not reach the server. Is notebook-nest running?")
        }
        let (data, response) = result

        let status = (response as? HTTPURLResponse)?.statusCode ?? 0
        guard (200..<300).contains(status) else {
            throw APIError(status: status, message: message(for: status, body: data))
        }
        return data
    }

    private static func message(for status: Int, body: Data) -> String {
        switch status {
        case 400: serverMessage(body) ?? "Please check the note and try again."
        case 401: "Your session has expired. Please log in again."
        case 403, 404: "That note could not be found. It may have been deleted."
        default: "Something went wrong on the server. Please try again."
        }
    }

    /// Nest error bodies carry "message" as a string or a list of strings.
    private static func serverMessage(_ body: Data) -> String? {
        let json = try? JSONSerialization.jsonObject(with: body) as? [String: Any]
        if let text = json?["message"] as? String { return text }
        if let list = json?["message"] as? [String] { return list.joined(separator: ". ") }
        return nil
    }
}

extension Error {
    /// A readable message for any error thrown while calling the API.
    var userMessage: String {
        (self as? APIError)?.message ?? "Something went wrong. Please try again."
    }
}
