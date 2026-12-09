package edu.fhnw.notebookandroid.notes

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import edu.fhnw.notebookandroid.R
import edu.fhnw.notebookandroid.api.Note

private val CardTitle = Color(0xFF111827)
private val CardPreview = Color(0xFF374151)

/**
 * One note in the grid: its colour, title, a short preview and a pin button.
 * The same card is used in the Pinned and Notes sections. Tapping the card
 * opens the note; tapping the pin pins or unpins it.
 */
@Composable
fun NoteCard(
    note: Note,
    onClick: () -> Unit,
    onTogglePin: () -> Unit,
    modifier: Modifier = Modifier,
    pinEnabled: Boolean = true,
) {
    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(14.dp),
        color = noteBackground(note.color),
        shadowElevation = 2.dp,
        modifier = modifier.fillMaxWidth(),
    ) {
        Column(Modifier.padding(start = 14.dp, end = 4.dp, top = 4.dp, bottom = 14.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    note.title,
                    color = CardTitle,
                    fontWeight = FontWeight.Bold,
                    fontSize = 15.sp,
                    lineHeight = 20.sp,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.weight(1f).padding(top = 6.dp),
                )
                PinButton(pinned = note.pinned, enabled = pinEnabled, onClick = onTogglePin)
            }
            val preview = previewText(note.content)
            if (preview.isNotEmpty()) {
                Spacer(Modifier.height(4.dp))
                Text(
                    preview,
                    color = CardPreview,
                    fontSize = 13.sp,
                    lineHeight = 19.sp,
                    maxLines = 4,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.padding(end = 10.dp),
                )
            }
        }
    }
}

/** Push-pin button: filled when pinned, outlined when not. Shared by the card and the editor. */
@Composable
fun PinButton(pinned: Boolean, enabled: Boolean, onClick: () -> Unit, modifier: Modifier = Modifier) {
    IconButton(onClick = onClick, enabled = enabled, modifier = modifier.size(40.dp)) {
        Icon(
            painterResource(if (pinned) R.drawable.ic_pin else R.drawable.ic_pin_outline),
            contentDescription = if (pinned) "Unpin note" else "Pin note",
            tint = CardTitle,
            modifier = Modifier.size(20.dp),
        )
    }
}
