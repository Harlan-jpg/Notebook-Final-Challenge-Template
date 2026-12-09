package edu.fhnw.notebookandroid

import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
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
import kotlinx.coroutines.launch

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
    // Kept here so the search survives opening and closing a note.
    var query by rememberSaveable { mutableStateOf("") }
    var pinning by remember { mutableStateOf(emptySet<String>()) }
    val scope = rememberCoroutineScope()

    /** Replaces one note in the list (or adds it), newest edit first. */
    fun upsert(saved: Note) {
        notes = (listOf(saved) + (notes ?: emptyList()).filter { it.id != saved.id }).sortedByUpdated()
    }

    /** Pins or unpins from a card. The card moves section right away. */
    fun togglePin(note: Note) {
        val pinned = !note.pinned
        notes = notes?.map { if (it.id == note.id) it.copy(pinned = pinned) else it }
        pinning = pinning + note.id
        scope.launch {
            try {
                upsert(NotebookApi.setPinned(user, note.id, pinned))
                error = null
            } catch (e: Exception) {
                // Put the note back where it was and say why.
                notes = notes?.map { if (it.id == note.id) it.copy(pinned = note.pinned) else it }
                error = e.userMessage()
            } finally {
                pinning = pinning - note.id
            }
        }
    }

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
            query = query,
            onQueryChange = { query = it },
            pinning = pinning,
            onRefresh = {
                refreshing = notes != null
                if (notes == null) error = null
                reloadKey++
            },
            onNewNote = { editing = NEW_NOTE },
            onOpenNote = { editing = it.id },
            onTogglePin = ::togglePin,
            onLogOut = { FirebaseAuth.getInstance().signOut() },
            modifier = modifier,
        )
    } else {
        NoteEditorScreen(
            user = user,
            noteId = editingId.takeIf { it != NEW_NOTE },
            onClose = { editing = null },
            // Update the list right away so the notes screen shows the change.
            onSaved = ::upsert,
            onDeleted = { id -> notes = notes?.filter { it.id != id } },
            modifier = modifier,
        )
    }
}
