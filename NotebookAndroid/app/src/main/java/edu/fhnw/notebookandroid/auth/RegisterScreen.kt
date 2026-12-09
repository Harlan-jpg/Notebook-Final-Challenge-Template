package edu.fhnw.notebookandroid.auth

import android.util.Patterns
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.height
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.google.firebase.auth.FirebaseAuth
import kotlinx.coroutines.launch
import kotlinx.coroutines.tasks.await

private fun validate(email: String, password: String, confirm: String): String? = when {
    !Patterns.EMAIL_ADDRESS.matcher(email.trim()).matches() -> "Enter a valid email address."
    password.length < 6 -> "Password must be at least 6 characters."
    password != confirm -> "Passwords don't match."
    else -> null
}

@Composable
fun RegisterScreen(onBackToLogin: () -> Unit, modifier: Modifier = Modifier) {
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var confirm by remember { mutableStateOf("") }
    var error by remember { mutableStateOf<String?>(null) }
    var loading by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()

    AuthScaffold(
        title = "Create account",
        subtitle = "Create an account to save your notes.",
        modifier = modifier,
    ) {
        FieldGroup {
            EmailField(email, { email = it }, enabled = !loading)
            FieldDivider()
            PasswordField("Password", password, { password = it }, enabled = !loading)
            FieldDivider()
            PasswordField("Confirm password", confirm, { confirm = it }, enabled = !loading)
        }
        ErrorText(error)
        Spacer(Modifier.height(20.dp))
        PrimaryButton("Create account", loading) {
            error = validate(email, password, confirm)
            if (error != null) return@PrimaryButton
            loading = true
            scope.launch {
                try {
                    // Creating the account also signs the user in.
                    FirebaseAuth.getInstance()
                        .createUserWithEmailAndPassword(email.trim(), password).await()
                } catch (e: Exception) {
                    error = authErrorMessage(e)
                    loading = false
                }
            }
        }
        Spacer(Modifier.height(8.dp))
        LinkButton("Back to log in", enabled = !loading, onClick = onBackToLogin)
    }
}
