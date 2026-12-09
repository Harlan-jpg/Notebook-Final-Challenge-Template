package edu.fhnw.notebookandroid.api

import org.json.JSONArray
import org.json.JSONObject

/** Colour of a new note until one is picked; the API uses the same default. */
const val DEFAULT_NOTE_COLOR = "gray"

/** A note as notebook-nest returns it. Dates stay as ISO-8601 strings. */
data class Note(
    val id: String,
    val title: String,
    val content: String,
    /** One of the NoteColors names, e.g. "yellow". */
    val color: String,
    val pinned: Boolean,
    val createdAt: String,
    val updatedAt: String,
)

/** JSON conversion for notes, kept separate so it can be unit tested. */
object NoteJson {
    fun parseNote(json: JSONObject) = Note(
        id = json.getString("id"),
        title = json.getString("title"),
        content = json.optString("content", ""),
        // Step #3 notes may have neither field: use the same defaults as the API.
        color = json.optString("color", DEFAULT_NOTE_COLOR),
        pinned = json.optBoolean("pinned", false),
        createdAt = json.getString("createdAt"),
        updatedAt = json.getString("updatedAt"),
    )

    fun parseNote(body: String): Note = parseNote(JSONObject(body))

    fun parseNotes(body: String): List<Note> {
        val array = JSONArray(body)
        return List(array.length()) { parseNote(array.getJSONObject(it)) }
    }

    /** Request body for create and update. Fields left null are not sent. */
    fun input(
        title: String? = null,
        content: String? = null,
        color: String? = null,
        pinned: Boolean? = null,
    ): String = JSONObject().apply {
        if (title != null) put("title", title)
        if (content != null) put("content", content)
        if (color != null) put("color", color)
        if (pinned != null) put("pinned", pinned)
    }.toString()

    /** Nest error bodies carry "message" as a string or a list of strings. */
    fun errorMessage(body: String): String? = try {
        when (val message = JSONObject(body).opt("message")) {
            is String -> message
            is JSONArray -> List(message.length()) { message.getString(it) }.joinToString(". ")
            else -> null
        }
    } catch (e: Exception) {
        null
    }
}

/** Newest edit first, matching the order the API returns. */
fun List<Note>.sortedByUpdated(): List<Note> = sortedByDescending { it.updatedAt }

/**
 * Notes whose title or content contains [query], ignoring case. A blank query
 * returns every note. Search runs on the notes already loaded from the API.
 */
fun List<Note>.search(query: String): List<Note> {
    val q = query.trim()
    if (q.isEmpty()) return this
    return filter { it.title.contains(q, ignoreCase = true) || it.content.contains(q, ignoreCase = true) }
}
