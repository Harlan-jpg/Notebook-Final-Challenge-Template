package edu.fhnw.notebookandroid.auth

import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.height
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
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

@Composable
fun LoginScreen(onCreateAccount: () -> Unit, modifier: Modifier = Modifier) {
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var error by remember { mutableStateOf<String?>(null) }
    var loading by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()

    AuthScaffold(title = "Log in", modifier = modifier) {
        EmailField(email, { email = it }, enabled = !loading)
        Spacer(Modifier.height(12.dp))
        PasswordField("Password", password, { password = it }, enabled = !loading)
        ErrorText(error)
        Spacer(Modifier.height(12.dp))
        PrimaryButton("Log in", loading, enabled = email.isNotBlank() && password.isNotEmpty()) {
            error = null
            loading = true
            scope.launch {
                try {
                    // On success the auth state listener in MainActivity shows Home.
                    FirebaseAuth.getInstance()
                        .signInWithEmailAndPassword(email.trim(), password).await()
                } catch (e: Exception) {
                    error = authErrorMessage(e)
                    loading = false
                }
            }
        }
        TextButton(onClick = onCreateAccount, enabled = !loading) {
            Text("Don't have an account? Create one")
        }
    }
}
