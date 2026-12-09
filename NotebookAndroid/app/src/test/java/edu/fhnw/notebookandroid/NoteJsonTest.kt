package edu.fhnw.notebookandroid

import edu.fhnw.notebookandroid.api.Note
import edu.fhnw.notebookandroid.api.NoteJson
import edu.fhnw.notebookandroid.api.search
import edu.fhnw.notebookandroid.api.sortedByUpdated
import edu.fhnw.notebookandroid.notes.NoteColors
import edu.fhnw.notebookandroid.notes.previewText
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class NoteJsonTest {
    private val json = """
        [{"id":"a1","ownerId":"u1","title":"Hello","content":"World","color":"yellow","pinned":true,
          "createdAt":"2026-12-09T10:00:00.000Z","updatedAt":"2026-12-09T10:00:00.000Z"},
         {"id":"b2","ownerId":"u1","title":"Step 3 note",
          "createdAt":"2026-12-09T09:00:00.000Z","updatedAt":"2026-12-09T11:00:00.000Z"}]
    """.trimIndent()

    private fun note(id: String, title: String, content: String, pinned: Boolean = false) =
        Note(id, title, content, "gray", pinned, "2026-01-01T00:00:00.000Z", "2026-01-01T00:00:00.000Z")

    @Test
    fun parsesAListOfNotes() {
        val notes = NoteJson.parseNotes(json)
        assertEquals(2, notes.size)
        assertEquals(
            Note("a1", "Hello", "World", "yellow", true, "2026-12-09T10:00:00.000Z", "2026-12-09T10:00:00.000Z"),
            notes[0],
        )
    }

    @Test
    fun step3NotesGetDefaults() {
        val note = NoteJson.parseNotes(json)[1]
        assertEquals("", note.content)
        assertEquals("gray", note.color)
        assertFalse(note.pinned)
    }

    @Test
    fun sortsByMostRecentEdit() {
        val sorted = NoteJson.parseNotes(json).sortedByUpdated()
        assertEquals(listOf("b2", "a1"), sorted.map { it.id })
    }

    @Test
    fun buildsRequestBodiesWithoutOwner() {
        val body = JSONObject(NoteJson.input("Title", "Body", "pink", true))
        assertEquals("Title", body.getString("title"))
        assertEquals("Body", body.getString("content"))
        assertEquals("pink", body.getString("color"))
        assertTrue(body.getBoolean("pinned"))
        assertFalse(body.has("ownerId"))
    }

    @Test
    fun pinBodySendsOnlyPinned() {
        val body = JSONObject(NoteJson.input(pinned = false))
        assertEquals(listOf("pinned"), body.keys().asSequence().toList())
        assertFalse(body.getBoolean("pinned"))
    }

    @Test
    fun hasTheFiveColoursInTheBrief() {
        assertEquals(listOf("yellow", "blue", "green", "pink", "gray"), NoteColors.map { it.name })
    }

    @Test
    fun searchMatchesTitleOrContentIgnoringCase() {
        val notes = listOf(
            note("moab", "Trip to Moab", "Delicate Arch at sunrise.", pinned = true),
            note("check", "Final checklist", "Finish and test the API."),
            note("gift", "Gift ideas", "Coffee subscription"),
        )
        assertEquals(listOf("moab"), notes.search("moab").map { it.id })
        assertEquals(listOf("check"), notes.search("api").map { it.id })
        assertEquals(listOf("gift"), notes.search("COFFEE").map { it.id })
        assertEquals(emptyList<Note>(), notes.search("zebra"))
        assertEquals(3, notes.search("  ").size)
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
