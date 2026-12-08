package edu.fhnw.notebookandroid

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.FirebaseUser
import edu.fhnw.notebookandroid.api.NotebookApi
import kotlinx.coroutines.launch

@Composable
fun HomeScreen(user: FirebaseUser, modifier: Modifier = Modifier) {
    var apiResult by remember { mutableStateOf<String?>(null) }
    var calling by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()

    Column(
        modifier = modifier.fillMaxSize().padding(24.dp),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Text("Pocket Notebook", style = MaterialTheme.typography.headlineMedium)
        Spacer(Modifier.height(8.dp))
        Text("Signed in as")
        Text(user.email ?: "", style = MaterialTheme.typography.titleMedium)
        Spacer(Modifier.height(24.dp))

        // Temporary: checks the API accepts our ID token (Step #2.5).
        OutlinedButton(
            onClick = {
                calling = true
                scope.launch {
                    apiResult = NotebookApi.checkAuthed(user)
                    calling = false
                }
            },
            enabled = !calling,
            modifier = Modifier.fillMaxWidth(),
        ) { Text(if (calling) "Calling API…" else "Test protected API") }
        apiResult?.let { Text(it, modifier = Modifier.padding(top = 8.dp)) }

        Spacer(Modifier.height(12.dp))
        Button(onClick = { FirebaseAuth.getInstance().signOut() }, modifier = Modifier.fillMaxWidth()) {
            Text("Log out")
        }
    }
}
