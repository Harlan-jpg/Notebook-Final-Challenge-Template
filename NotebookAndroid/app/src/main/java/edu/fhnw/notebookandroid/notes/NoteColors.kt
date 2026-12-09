package edu.fhnw.notebookandroid.notes

import androidx.compose.ui.graphics.Color
import edu.fhnw.notebookandroid.api.DEFAULT_NOTE_COLOR

/** A note colour: the name the API stores, a label, and the background colour. */
data class NoteColor(val name: String, val label: String, val background: Color)

/** The five note colours. Names and hex values match the API, web and iOS. */
val NoteColors = listOf(
    NoteColor("yellow", "Yellow", Color(0xFFFCEDB0)),
    NoteColor("blue", "Blue", Color(0xFFCDE1FA)),
    NoteColor("green", "Green", Color(0xFFCFF0DC)),
    NoteColor("pink", "Pink", Color(0xFFFAD3E1)),
    NoteColor("gray", "Gray", Color(0xFFE4E5E9)),
)

/** The background for a colour name; unknown names get the default colour. */
fun noteBackground(name: String): Color =
    (NoteColors.firstOrNull { it.name == name } ?: NoteColors.first { it.name == DEFAULT_NOTE_COLOR }).background
