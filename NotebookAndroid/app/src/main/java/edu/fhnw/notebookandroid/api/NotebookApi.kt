package edu.fhnw.notebookandroid.api

import com.google.firebase.auth.FirebaseUser
import edu.fhnw.notebookandroid.BuildConfig
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.tasks.await
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody

/** A failed API call, with a message that can be shown to the user. */
class ApiException(val status: Int, message: String) : Exception(message)

/**
 * Calls the notes endpoints of notebook-nest with the user's Firebase ID token.
 * API_BASE_URL is set in app/build.gradle.kts.
 */
object NotebookApi {
    private val client = OkHttpClient()
    private val jsonType = "application/json".toMediaType()

    suspend fun listNotes(user: FirebaseUser): List<Note> =
        NoteJson.parseNotes(send(user, "/notes") { get() })

    suspend fun getNote(user: FirebaseUser, id: String): Note =
        NoteJson.parseNote(send(user, "/notes/$id") { get() })

    suspend fun createNote(
        user: FirebaseUser,
        title: String,
        content: String,
        color: String,
        pinned: Boolean,
    ): Note {
        val body = NoteJson.input(title, content, color, pinned).toRequestBody(jsonType)
        return NoteJson.parseNote(send(user, "/notes") { post(body) })
    }

    suspend fun updateNote(
        user: FirebaseUser,
        id: String,
        title: String,
        content: String,
        color: String,
        pinned: Boolean,
    ): Note {
        val body = NoteJson.input(title, content, color, pinned).toRequestBody(jsonType)
        return NoteJson.parseNote(send(user, "/notes/$id") { patch(body) })
    }

    /** Pins or unpins a note; only "pinned" is sent, so nothing else changes. */
    suspend fun setPinned(user: FirebaseUser, id: String, pinned: Boolean): Note {
        val body = NoteJson.input(pinned = pinned).toRequestBody(jsonType)
        return NoteJson.parseNote(send(user, "/notes/$id") { patch(body) })
    }

    suspend fun deleteNote(user: FirebaseUser, id: String) {
        send(user, "/notes/$id") { delete() }
    }

    /** Sends one request and returns the response body, or throws ApiException. */
    private suspend fun send(
        user: FirebaseUser,
        path: String,
        configure: Request.Builder.() -> Request.Builder,
    ): String {
        val token: String? = try {
            user.getIdToken(false).await().token
        } catch (e: Exception) {
            null
        }
        if (token == null) throw ApiException(401, "Your session has expired. Please log in again.")

        val request = Request.Builder()
            .url("${BuildConfig.API_BASE_URL}$path")
            .header("Authorization", "Bearer $token")
            .configure()
            .build()

        return withContext(Dispatchers.IO) {
            val response = try {
                client.newCall(request).execute()
            } catch (e: Exception) {
                throw ApiException(0, "Could not reach the server. Is notebook-nest running?")
            }
            response.use {
                val body = it.body.string()
                if (!it.isSuccessful) throw ApiException(it.code, messageFor(it.code, body))
                body
            }
        }
    }

    private fun messageFor(status: Int, body: String): String = when (status) {
        400 -> NoteJson.errorMessage(body) ?: "Please check the note and try again."
        401 -> "Your session has expired. Please log in again."
        403, 404 -> "That note could not be found. It may have been deleted."
        else -> "Something went wrong on the server. Please try again."
    }
}

/** A readable message for any error thrown while calling the API. */
fun Throwable.userMessage(): String =
    (this as? ApiException)?.message ?: "Something went wrong. Please try again."
