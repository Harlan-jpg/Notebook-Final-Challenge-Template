package edu.fhnw.notebookandroid

import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.FirebaseUser
import edu.fhnw.notebookandroid.api.Note
import edu.fhnw.notebookandroid.api.NotebookApi
import edu.fhnw.notebookandroid.api.sortedByUpdated
import edu.fhnw.notebookandroid.api.userMessage
import edu.fhnw.notebookandroid.notes.NoteEditorScreen
import edu.fhnw.notebookandroid.notes.NotesScreen

/** Value of `editing` while a new note is being written. */
private const val NEW_NOTE = ""

/**
 * The signed-in part of the app: the notes screen, and the editor on top of it.
 * The notes list lives here so it survives opening and closing the editor.
 */
@Composable
fun HomeScreen(user: FirebaseUser, modifier: Modifier = Modifier) {
    var notes by remember { mutableStateOf<List<Note>?>(null) }
    var error by remember { mutableStateOf<String?>(null) }
    var refreshing by remember { mutableStateOf(false) }
    var reloadKey by remember { mutableIntStateOf(0) }
    // null: editor closed. NEW_NOTE: creating. Otherwise the id being edited.
    var editing by rememberSaveable { mutableStateOf<String?>(null) }

    // Loads the notes at first, and again on pull-to-refresh / "Try again".
    LaunchedEffect(user.uid, reloadKey) {
        try {
            notes = NotebookApi.listNotes(user)
            error = null
        } catch (e: Exception) {
            error = e.userMessage()
        } finally {
            refreshing = false
        }
    }

    val editingId = editing
    if (editingId == null) {
        NotesScreen(
            notes = notes,
            error = error,
            refreshing = refreshing,
            onRefresh = {
                refreshing = notes != null
                if (notes == null) error = null
                reloadKey++
            },
            onNewNote = { editing = NEW_NOTE },
            onOpenNote = { editing = it.id },
            onLogOut = { FirebaseAuth.getInstance().signOut() },
            modifier = modifier,
        )
    } else {
        NoteEditorScreen(
            user = user,
            noteId = editingId.takeIf { it != NEW_NOTE },
            onClose = { editing = null },
            // Update the list right away so the notes screen shows the change.
            onSaved = { saved ->
                notes = (listOf(saved) + (notes ?: emptyList()).filter { it.id != saved.id }).sortedByUpdated()
            },
            onDeleted = { id -> notes = notes?.filter { it.id != id } },
            modifier = modifier,
        )
    }
}
