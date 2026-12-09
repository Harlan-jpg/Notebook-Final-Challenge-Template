package edu.fhnw.notebookandroid.notes

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.IconButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TextField
import androidx.compose.material3.TextFieldDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.google.firebase.auth.FirebaseUser
import edu.fhnw.notebookandroid.R
import edu.fhnw.notebookandroid.api.Note
import edu.fhnw.notebookandroid.api.NotebookApi
import edu.fhnw.notebookandroid.api.userMessage
import edu.fhnw.notebookandroid.auth.BrandBlue
import kotlinx.coroutines.launch

private val TextPrimary = Color(0xFF111827)
private val Placeholder = Color(0xFF9CA3AF)
private val ChipGrey = Color(0xFFF3F4F6)
private val DeleteRed = Color(0xFFDC2626)

/**
 * Create a note (noteId == null) or edit an existing one, which is loaded
 * from the API first. onSaved/onDeleted let the notes screen update at once.
 */
@Composable
fun NoteEditorScreen(
    user: FirebaseUser,
    noteId: String?,
    onClose: () -> Unit,
    onSaved: (Note) -> Unit,
    onDeleted: (String) -> Unit,
    modifier: Modifier = Modifier,
) {
    var note by remember { mutableStateOf<Note?>(null) }
    var title by remember { mutableStateOf("") }
    var content by remember { mutableStateOf("") }
    var loading by remember { mutableStateOf(noteId != null) }
    var loadError by remember { mutableStateOf<String?>(null) }
    var error by remember { mutableStateOf<String?>(null) }
    var saving by remember { mutableStateOf(false) }
    var deleting by remember { mutableStateOf(false) }
    var confirmDelete by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()

    // Load the latest copy of an existing note.
    LaunchedEffect(noteId) {
        if (noteId == null) return@LaunchedEffect
        try {
            val loaded = NotebookApi.getNote(user, noteId)
            note = loaded
            title = loaded.title
            content = loaded.content
        } catch (e: Exception) {
            loadError = e.userMessage()
        } finally {
            loading = false
        }
    }

    val busy = saving || deleting
    val current = note
    val changed = current == null || title != current.title || content != current.content
    val canSave = title.isNotBlank() && changed && !busy && !loading && loadError == null

    BackHandler(enabled = !busy) { onClose() }

    fun save() {
        error = null
        saving = true
        scope.launch {
            try {
                val saved = if (current == null) {
                    NotebookApi.createNote(user, title.trim(), content)
                } else {
                    NotebookApi.updateNote(user, current.id, title.trim(), content)
                }
                onSaved(saved)
                onClose()
            } catch (e: Exception) {
                error = e.userMessage()
                saving = false
            }
        }
    }

    fun delete() {
        val id = current?.id ?: return
        deleting = true
        scope.launch {
            try {
                NotebookApi.deleteNote(user, id)
                confirmDelete = false
                onDeleted(id)
                onClose()
            } catch (e: Exception) {
                error = e.userMessage()
                deleting = false
                confirmDelete = false
            }
        }
    }

    Column(modifier.fillMaxSize().background(Color.White).imePadding()) {
        Row(
            modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            IconButton(
                onClick = onClose,
                enabled = !busy,
                colors = IconButtonDefaults.iconButtonColors(containerColor = ChipGrey),
            ) {
                Icon(painterResource(R.drawable.ic_arrow_back), contentDescription = "Back to notes", tint = TextPrimary)
            }
            Spacer(Modifier.weight(1f))
            if (current != null) {
                IconButton(onClick = { confirmDelete = true }, enabled = !busy) {
                    Icon(painterResource(R.drawable.ic_delete), contentDescription = "Delete note", tint = DeleteRed)
                }
                Spacer(Modifier.width(4.dp))
            }
            TextButton(
                onClick = ::save,
                enabled = canSave,
                shape = RoundedCornerShape(50),
                modifier = Modifier.background(ChipGrey, CircleShape),
            ) {
                if (saving) {
                    CircularProgressIndicator(color = BrandBlue, strokeWidth = 2.dp, modifier = Modifier.size(16.dp))
                } else {
                    Text("Save", color = if (canSave) BrandBlue else Placeholder, fontWeight = FontWeight.SemiBold)
                }
            }
        }

        when {
            loading -> Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                CircularProgressIndicator(color = BrandBlue)
            }

            loadError != null -> Box(Modifier.fillMaxSize().padding(32.dp), contentAlignment = Alignment.Center) {
                Text(loadError ?: "", color = Placeholder)
            }

            else -> Column(Modifier.fillMaxSize().padding(horizontal = 4.dp), verticalArrangement = Arrangement.Top) {
                TextField(
                    value = title,
                    onValueChange = { if (it.length <= 200) title = it },
                    placeholder = { Text("Title", color = Placeholder, fontSize = 28.sp, fontWeight = FontWeight.Bold) },
                    textStyle = TextStyle(fontSize = 28.sp, fontWeight = FontWeight.Bold, color = TextPrimary),
                    singleLine = true,
                    colors = editorFieldColors(),
                    modifier = Modifier.fillMaxWidth(),
                )
                error?.let {
                    Text(
                        it,
                        color = MaterialTheme.colorScheme.error,
                        style = MaterialTheme.typography.bodyMedium,
                        modifier = Modifier.padding(horizontal = 16.dp),
                    )
                }
                TextField(
                    value = content,
                    onValueChange = { content = it },
                    placeholder = { Text("Start writing…", color = Placeholder) },
                    textStyle = MaterialTheme.typography.bodyLarge.copy(color = TextPrimary),
                    colors = editorFieldColors(),
                    modifier = Modifier.fillMaxWidth().weight(1f),
                )
            }
        }
    }

    if (confirmDelete) {
        AlertDialog(
            onDismissRequest = { if (!deleting) confirmDelete = false },
            title = { Text("Delete this note?") },
            text = { Text("This permanently removes the note from all of your devices.") },
            confirmButton = {
                TextButton(onClick = ::delete, enabled = !deleting) {
                    Text(if (deleting) "Deleting…" else "Delete", color = DeleteRed, fontWeight = FontWeight.SemiBold)
                }
            },
            dismissButton = {
                TextButton(onClick = { confirmDelete = false }, enabled = !deleting) {
                    Text("Cancel", color = TextPrimary)
                }
            },
            containerColor = Color.White,
        )
    }
}

@Composable
private fun editorFieldColors() = TextFieldDefaults.colors(
    focusedContainerColor = Color.Transparent,
    unfocusedContainerColor = Color.Transparent,
    disabledContainerColor = Color.Transparent,
    focusedIndicatorColor = Color.Transparent,
    unfocusedIndicatorColor = Color.Transparent,
    disabledIndicatorColor = Color.Transparent,
    cursorColor = BrandBlue,
)
