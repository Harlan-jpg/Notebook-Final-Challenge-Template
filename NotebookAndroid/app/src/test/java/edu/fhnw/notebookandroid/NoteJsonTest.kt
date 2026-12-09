package edu.fhnw.notebookandroid

import edu.fhnw.notebookandroid.api.Note
import edu.fhnw.notebookandroid.api.NoteJson
import edu.fhnw.notebookandroid.api.sortedByUpdated
import edu.fhnw.notebookandroid.notes.previewText
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Test

class NoteJsonTest {
    private val json = """
        [{"id":"a1","ownerId":"u1","title":"Hello","content":"World",
          "createdAt":"2026-12-09T10:00:00.000Z","updatedAt":"2026-12-09T10:00:00.000Z"},
         {"id":"b2","ownerId":"u1","title":"No content",
          "createdAt":"2026-12-09T09:00:00.000Z","updatedAt":"2026-12-09T11:00:00.000Z"}]
    """.trimIndent()

    @Test
    fun parsesAListOfNotes() {
        val notes = NoteJson.parseNotes(json)
        assertEquals(2, notes.size)
        assertEquals(Note("a1", "Hello", "World", "2026-12-09T10:00:00.000Z", "2026-12-09T10:00:00.000Z"), notes[0])
    }

    @Test
    fun missingContentBecomesEmpty() {
        assertEquals("", NoteJson.parseNotes(json)[1].content)
    }

    @Test
    fun sortsByMostRecentEdit() {
        val sorted = NoteJson.parseNotes(json).sortedByUpdated()
        assertEquals(listOf("b2", "a1"), sorted.map { it.id })
    }

    @Test
    fun buildsRequestBodiesWithoutOwner() {
        val body = JSONObject(NoteJson.input("Title", "Body"))
        assertEquals("Title", body.getString("title"))
        assertEquals("Body", body.getString("content"))
        assertFalse(body.has("ownerId"))
    }

    @Test
    fun readsNestErrorMessages() {
        assertEquals("title should not be empty", NoteJson.errorMessage("""{"message":["title should not be empty"],"statusCode":400}"""))
        assertEquals("Not Found", NoteJson.errorMessage("""{"message":"Not Found"}"""))
        assertNull(NoteJson.errorMessage("not json"))
    }

    @Test
    fun previewKeepsShortContent() {
        assertEquals("Short note", previewText("  Short note \n"))
    }

    @Test
    fun previewCutsLongContent() {
        val preview = previewText("x".repeat(500))
        assertEquals(201, preview.length)
        assertEquals('…', preview.last())
    }
}
