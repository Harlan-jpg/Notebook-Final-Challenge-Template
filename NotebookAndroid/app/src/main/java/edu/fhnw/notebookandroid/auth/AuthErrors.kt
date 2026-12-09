package edu.fhnw.notebookandroid.auth

import com.google.firebase.FirebaseNetworkException
import com.google.firebase.FirebaseTooManyRequestsException
import com.google.firebase.auth.FirebaseAuthInvalidCredentialsException
import com.google.firebase.auth.FirebaseAuthInvalidUserException
import com.google.firebase.auth.FirebaseAuthUserCollisionException
import com.google.firebase.auth.FirebaseAuthWeakPasswordException

/** Turns Firebase Auth exceptions into messages a user can act on. */
fun authErrorMessage(e: Exception): String = when (e) {
    is FirebaseAuthWeakPasswordException -> "Password must be at least 6 characters."
    is FirebaseAuthUserCollisionException -> "An account with that email already exists."
    is FirebaseAuthInvalidUserException,
    is FirebaseAuthInvalidCredentialsException -> "Incorrect email or password."
    is FirebaseTooManyRequestsException -> "Too many attempts. Please wait and try again."
    is FirebaseNetworkException -> "Network error. Check your connection and try again."
    else -> "Something went wrong. Please try again."
}
