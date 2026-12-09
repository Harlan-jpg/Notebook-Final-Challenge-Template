package edu.fhnw.notebookandroid.api

import org.json.JSONArray
import org.json.JSONObject

/** A note as notebook-nest returns it. Dates stay as ISO-8601 strings. */
data class Note(
    val id: String,
    val title: String,
    val content: String,
    val createdAt: String,
    val updatedAt: String,
)

/** JSON conversion for notes, kept separate so it can be unit tested. */
object NoteJson {
    fun parseNote(json: JSONObject) = Note(
        id = json.getString("id"),
        title = json.getString("title"),
        content = json.optString("content", ""),
        createdAt = json.getString("createdAt"),
        updatedAt = json.getString("updatedAt"),
    )

    fun parseNote(body: String): Note = parseNote(JSONObject(body))

    fun parseNotes(body: String): List<Note> {
        val array = JSONArray(body)
        return List(array.length()) { parseNote(array.getJSONObject(it)) }
    }

    /** Request body for create and update. Fields left null are not sent. */
    fun input(title: String?, content: String?): String = JSONObject().apply {
        if (title != null) put("title", title)
        if (content != null) put("content", content)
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
