package dev.offerpath

import org.springframework.http.MediaType.APPLICATION_JSON
import com.fasterxml.jackson.databind.ObjectMapper
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.test.web.servlet.*

@SpringBootTest(properties = [
    "spring.datasource.url=jdbc:h2:mem:offerpath;MODE=MySQL;DB_CLOSE_DELAY=-1",
    "spring.datasource.username=sa", "spring.datasource.password=",
    "spring.sql.init.mode=always", "offerpath.secret=0123456789abcdef0123456789abcdef"
])
@AutoConfigureMockMvc
class ApiTest @Autowired constructor(val mvc: MockMvc, val json: ObjectMapper,
                                    val db: org.springframework.jdbc.core.JdbcTemplate) {
    private fun account(name: String): String {
        val body = """{"name":"$name","email":"$name@example.org","password":"test-password"}"""
        mvc.post("/auth/register") { contentType = APPLICATION_JSON; content = body }
            .andExpect { status { isCreated() }; jsonPath("$.hashed_password") { doesNotExist() } }
        mvc.post("/auth/register") { contentType = APPLICATION_JSON; content = body }
            .andExpect { status { isBadRequest() } }
        val result = mvc.post("/auth/login") { contentType = APPLICATION_JSON; content = body }
            .andExpect { status { isOk() } }.andReturn()
        return "Bearer " + json.readTree(result.response.contentAsString)["access_token"].asText()
    }

    @Test
    fun lifecycle() {
        val owner = account("alex")
        val other = account("sam")
        val path = "/applications"
        val job = """{"company":"Example","job_title":"Developer","location":"Remote",
            "job_url":"https://example.org","status":"Applied","source":"Web","job_description":"Build APIs"}"""
        mvc.get("/auth/test-auth") { header("Authorization", owner) }
            .andExpect { jsonPath("$.name") { value("alex") } }
        mvc.get(path).andExpect { status { isUnauthorized() } }
        mvc.get(path) { header("Authorization", "Bearer bad") }.andExpect { status { isUnauthorized() } }
        val result = mvc.post(path) {
            header("Authorization", owner)
            contentType = APPLICATION_JSON
            content = job
        }.andExpect { status { isOk() }; jsonPath("$.status") { value("Applied") } }.andReturn()
        val item = path + "/" + json.readTree(result.response.contentAsString)["id"].asInt()
        val id = item.substringAfterLast('/').toInt()
        db.update("UPDATE applications SET notes=? WHERE id=?", "Keep me", id)
        mvc.get(item) { header("Authorization", owner) }.andExpect {
            jsonPath("$.date_applied") { exists() }
            jsonPath("$.updated_at") { exists() }
            jsonPath("$.notes") { doesNotExist() }
        }
        mvc.put(item) {
            header("Authorization", other)
            contentType = APPLICATION_JSON
            content = job
        }.andExpect { status { isNotFound() } }
        mvc.put(item) {
            header("Authorization", owner)
            contentType = APPLICATION_JSON
            content = "{}"
        }.andExpect { status { isUnprocessableEntity() } }
        mvc.get(path) { header("Authorization", other) }.andExpect { content { json("[]") } }
        mvc.get(item) { header("Authorization", other) }.andExpect { status { isNotFound() } }
        mvc.patch(item) {
            header("Authorization", other)
            contentType = APPLICATION_JSON
            content = """{"status":"Rejected"}"""
        }.andExpect { status { isNotFound() } }
        mvc.delete(item) { header("Authorization", other) }.andExpect { status { isNotFound() } }
        mvc.get("$path?job_title=Developer") { header("Authorization", owner) }
            .andExpect { jsonPath("$[0].status") { value("Applied") } }
        mvc.patch(item) {
            header("Authorization", owner)
            contentType = APPLICATION_JSON
            content = """{"status":"Interview"}"""
        }.andExpect { jsonPath("$.status") { value("Interview") }; jsonPath("$.company") { value("Example") } }
        mvc.put(item) {
            header("Authorization", owner)
            contentType = APPLICATION_JSON
            content = job
        }.andExpect { jsonPath("$.status") { value("Applied") } }
        check(db.queryForObject("SELECT notes FROM applications WHERE id=?", String::class.java, id) == "Keep me")
        mvc.delete(item) { header("Authorization", owner) }.andExpect { status { isOk() } }
        mvc.get(item) { header("Authorization", owner) }.andExpect { status { isNotFound() } }
    }
}
