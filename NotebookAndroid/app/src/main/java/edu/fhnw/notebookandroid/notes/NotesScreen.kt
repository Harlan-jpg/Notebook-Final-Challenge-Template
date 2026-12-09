package edu.fhnw.notebookandroid.notes

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyGridScope
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextField
import androidx.compose.material3.TextFieldDefaults
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import edu.fhnw.notebookandroid.R
import edu.fhnw.notebookandroid.api.Note
import edu.fhnw.notebookandroid.api.search
import edu.fhnw.notebookandroid.auth.BrandBlue
import edu.fhnw.notebookandroid.auth.ScreenBackground

private val TextPrimary = Color(0xFF111827)
private val TextSecondary = Color(0xFF6B7280)
private val SearchBackground = Color(0xFFE5E7EB)

/**
 * The main Pocket Notebook screen. It only displays what it is given; the
 * caller (HomeScreen) loads the notes and handles the actions.
 *
 * @param notes null until the first load finishes.
 * @param pinning ids of notes whose pin is being saved.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun NotesScreen(
    notes: List<Note>?,
    error: String?,
    refreshing: Boolean,
    query: String,
    onQueryChange: (String) -> Unit,
    pinning: Set<String>,
    onRefresh: () -> Unit,
    onNewNote: () -> Unit,
    onOpenNote: (Note) -> Unit,
    onTogglePin: (Note) -> Unit,
    onLogOut: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Column(modifier.fillMaxSize().background(ScreenBackground)) {
        var menuOpen by remember { mutableStateOf(false) }
        Row(
            modifier = Modifier.fillMaxWidth().padding(horizontal = 8.dp, vertical = 4.dp),
            horizontalArrangement = Arrangement.End,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            // "•••" menu holding Log out, as in the design.
            Box {
                IconButton(onClick = { menuOpen = true }) {
                    Icon(painterResource(R.drawable.ic_more_horiz), contentDescription = "More", tint = TextSecondary)
                }
                DropdownMenu(expanded = menuOpen, onDismissRequest = { menuOpen = false }) {
                    DropdownMenuItem(
                        text = { Text("Log out") },
                        onClick = {
                            menuOpen = false
                            onLogOut()
                        },
                    )
                }
            }
            IconButton(onClick = onNewNote) {
                Icon(painterResource(R.drawable.ic_add), contentDescription = "New note", tint = BrandBlue)
            }
        }
        Text(
            "Notes",
            style = MaterialTheme.typography.headlineLarge,
            fontWeight = FontWeight.Bold,
            color = TextPrimary,
            modifier = Modifier.padding(horizontal = 16.dp),
        )
        SearchField(
            query = query,
            onQueryChange = onQueryChange,
            modifier = Modifier.padding(horizontal = 16.dp, vertical = 12.dp),
        )

        when {
            // First load: nothing to show yet.
            notes == null && error == null -> Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                CircularProgressIndicator(color = BrandBlue)
            }

            notes == null -> Message(
                title = "Couldn't load your notes",
                body = error ?: "",
                buttonLabel = "Try again",
                onButton = onRefresh,
            )

            else -> Column {
                // A refresh or pin failed: keep showing the notes, plus the error.
                if (error != null) {
                    Text(
                        error,
                        color = MaterialTheme.colorScheme.error,
                        style = MaterialTheme.typography.bodyMedium,
                        modifier = Modifier.padding(horizontal = 16.dp, vertical = 4.dp),
                    )
                }
                PullToRefreshBox(
                    isRefreshing = refreshing,
                    onRefresh = onRefresh,
                    modifier = Modifier.fillMaxSize(),
                ) {
                    val matches = notes.search(query)
                    when {
                        notes.isEmpty() -> Message(
                            title = "No notes yet",
                            body = "Create your first note to get started.",
                            buttonLabel = "New note",
                            onButton = onNewNote,
                            // Scrollable so pull-to-refresh also works when empty.
                            modifier = Modifier.verticalScroll(rememberScrollState()),
                        )

                        matches.isEmpty() -> Message(
                            title = "No matching notes",
                            body = "Nothing in your notes matches “${query.trim()}”.",
                            buttonLabel = "Clear search",
                            onButton = { onQueryChange("") },
                            modifier = Modifier.verticalScroll(rememberScrollState()),
                        )

                        else -> {
                            // Each match stays in its own section.
                            val pinned = matches.filter { it.pinned }
                            val others = matches.filter { !it.pinned }
                            // Adaptive columns: 2 on a phone, more on wider screens.
                            // Cards in a row line up at the top; each keeps its own height.
                            LazyVerticalGrid(
                                columns = GridCells.Adaptive(150.dp),
                                contentPadding = PaddingValues(start = 16.dp, end = 16.dp, bottom = 24.dp),
                                horizontalArrangement = Arrangement.spacedBy(12.dp),
                                verticalArrangement = Arrangement.spacedBy(12.dp),
                                modifier = Modifier.fillMaxSize(),
                            ) {
                                if (query.isNotBlank()) {
                                    item(key = "count", span = { GridItemSpan(maxLineSpan) }) {
                                        val count = matches.size
                                        Text(
                                            "$count matching ${if (count == 1) "note" else "notes"}",
                                            color = TextSecondary,
                                            fontSize = 13.sp,
                                        )
                                    }
                                }
                                // The Pinned section is left out when nothing is pinned.
                                noteSection("Pinned", pinned, pinning, onOpenNote, onTogglePin)
                                noteSection("Notes", others, pinning, onOpenNote, onTogglePin)
                            }
                        }
                    }
                }
            }
        }
    }
}

/** A heading and its cards, or nothing at all when [notes] is empty. */
private fun LazyGridScope.noteSection(
    title: String,
    notes: List<Note>,
    pinning: Set<String>,
    onOpenNote: (Note) -> Unit,
    onTogglePin: (Note) -> Unit,
) {
    if (notes.isEmpty()) return
    item(key = "header-$title", span = { GridItemSpan(maxLineSpan) }) { SectionLabel(title) }
    items(notes, key = { it.id }) { note ->
        NoteCard(
            note = note,
            onClick = { onOpenNote(note) },
            onTogglePin = { onTogglePin(note) },
            pinEnabled = note.id !in pinning,
        )
    }
}

/** Rounded search box; filtering happens as the user types. */
@Composable
private fun SearchField(query: String, onQueryChange: (String) -> Unit, modifier: Modifier = Modifier) {
    TextField(
        value = query,
        onValueChange = onQueryChange,
        placeholder = { Text("Search", color = TextSecondary) },
        leadingIcon = {
            Icon(painterResource(R.drawable.ic_search), contentDescription = null, tint = TextSecondary)
        },
        trailingIcon = {
            if (query.isNotEmpty()) {
                IconButton(onClick = { onQueryChange("") }) {
                    Icon(painterResource(R.drawable.ic_close), contentDescription = "Clear search", tint = TextSecondary)
                }
            }
        },
        singleLine = true,
        shape = RoundedCornerShape(12.dp),
        keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
        colors = TextFieldDefaults.colors(
            focusedContainerColor = SearchBackground,
            unfocusedContainerColor = SearchBackground,
            focusedIndicatorColor = Color.Transparent,
            unfocusedIndicatorColor = Color.Transparent,
            focusedTextColor = TextPrimary,
            unfocusedTextColor = TextPrimary,
            cursorColor = BrandBlue,
        ),
        modifier = modifier.fillMaxWidth(),
    )
}

/** Small grey uppercase heading above a group of notes. */
@Composable
private fun SectionLabel(text: String) {
    Text(
        text.uppercase(),
        color = TextSecondary,
        fontSize = 12.sp,
        fontWeight = FontWeight.SemiBold,
        letterSpacing = 0.5.sp,
        modifier = Modifier.padding(top = 4.dp),
    )
}

@Composable
private fun Message(
    title: String,
    body: String,
    buttonLabel: String,
    onButton: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Column(
        modifier = modifier.fillMaxSize().padding(32.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Spacer(Modifier.height(48.dp))
        Text(title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold, color = TextPrimary)
        Spacer(Modifier.height(4.dp))
        Text(body, color = TextSecondary, textAlign = TextAlign.Center)
        Spacer(Modifier.height(16.dp))
        Button(
            onClick = onButton,
            shape = RoundedCornerShape(10.dp),
            colors = ButtonDefaults.buttonColors(containerColor = BrandBlue),
        ) { Text(buttonLabel, color = Color.White, fontWeight = FontWeight.SemiBold) }
    }
}
