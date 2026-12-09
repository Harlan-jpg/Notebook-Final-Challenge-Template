package edu.fhnw.notebookandroid.notes

/** Longest preview shown on a note card; the card's maxLines also clamps it. */
const val PREVIEW_LENGTH = 200

/** The start of a note's content, cut at [max] characters with an ellipsis. */
fun previewText(content: String, max: Int = PREVIEW_LENGTH): String {
    val text = content.trim()
    return if (text.length > max) text.take(max).trimEnd() + "…" else text
}
