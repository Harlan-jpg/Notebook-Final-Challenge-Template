package edu.fhnw.notebookandroid.api

import com.google.firebase.auth.FirebaseUser
import edu.fhnw.notebookandroid.BuildConfig
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.tasks.await
import kotlinx.coroutines.withContext
import okhttp3.OkHttpClient
import okhttp3.Request

/**
 * Calls notebook-nest with the user's Firebase ID token.
 *
 * API_BASE_URL is set in app/build.gradle.kts. The emulator reaches the
 * computer it runs on at 10.0.2.2, not localhost.
 */
object NotebookApi {
    private val client = OkHttpClient()

    /** GET /authed: returns "<status>: <body>" for display. */
    suspend fun checkAuthed(user: FirebaseUser): String {
        val token = user.getIdToken(false).await().token
            ?: return "No ID token available"
        val request = Request.Builder()
            .url("${BuildConfig.API_BASE_URL}/authed")
            .header("Authorization", "Bearer $token")
            .build()
        return withContext(Dispatchers.IO) {
            try {
                client.newCall(request).execute().use { response ->
                    "${response.code}: ${response.body.string()}"
                }
            } catch (e: Exception) {
                "Could not reach the API: ${e.message}"
            }
        }
    }
}
