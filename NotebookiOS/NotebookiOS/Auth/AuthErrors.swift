import FirebaseAuth
import Foundation

/// Turns Firebase Auth errors into messages a user can act on.
func authErrorMessage(_ error: Error) -> String {
    guard let code = AuthErrorCode(rawValue: (error as NSError).code) else {
        return "Something went wrong. Please try again."
    }
    switch code {
    case .invalidEmail:
        return "That email address isn't valid."
    case .invalidCredential, .wrongPassword, .userNotFound:
        return "Incorrect email or password."
    case .emailAlreadyInUse:
        return "An account with that email already exists."
    case .weakPassword:
        return "Password must be at least 6 characters."
    case .tooManyRequests:
        return "Too many attempts. Please wait and try again."
    case .networkError:
        return "Network error. Check your connection and try again."
    default:
        return "Something went wrong. Please try again."
    }
}
