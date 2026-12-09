package edu.fhnw.notebookandroid

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.FirebaseUser
import edu.fhnw.notebookandroid.auth.LoginScreen
import edu.fhnw.notebookandroid.auth.RegisterScreen
import edu.fhnw.notebookandroid.auth.ScreenBackground
import edu.fhnw.notebookandroid.ui.theme.NotebookAndroidTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            NotebookAndroidTheme {
                Scaffold(modifier = Modifier.fillMaxSize(), containerColor = ScreenBackground) { innerPadding ->
                    NotebookApp(Modifier.padding(innerPadding))
                }
            }
        }
    }
}

/**
 * Shows Home when signed in, otherwise Login/Register. Firebase keeps the
 * session on the device, so a signed-in user stays signed in after restarting.
 */
@Composable
fun NotebookApp(modifier: Modifier = Modifier) {
    val auth = remember { FirebaseAuth.getInstance() }
    var user by remember { mutableStateOf<FirebaseUser?>(auth.currentUser) }
    var showRegister by remember { mutableStateOf(false) }

    DisposableEffect(auth) {
        val listener = FirebaseAuth.AuthStateListener { user = it.currentUser }
        auth.addAuthStateListener(listener)
        onDispose { auth.removeAuthStateListener(listener) }
    }

    val current = user
    when {
        current != null -> HomeScreen(current, modifier)
        showRegister -> RegisterScreen(onBackToLogin = { showRegister = false }, modifier = modifier)
        else -> LoginScreen(onCreateAccount = { showRegister = true }, modifier = modifier)
    }
}
