package dev.offerpath

import com.fasterxml.jackson.databind.ObjectMapper
import io.jsonwebtoken.Jwts
import io.jsonwebtoken.security.Keys
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.test.web.servlet.*
import org.springframework.transaction.annotation.Transactional
import java.util.*

@SpringBootTest(properties = ["spring.sql.init.mode=never", "offerpath.secret=local-test-key-for-mockmvc-only-123456"])
@AutoConfigureMockMvc(printOnlyOnFailure = false, print = org.springframework.boot.test.autoconfigure.web.servlet.MockMvcPrint.NONE)
@Transactional(readOnly = true)
class MySqlCheck @Autowired constructor(val mvc: MockMvc, val json: ObjectMapper, val db: JdbcTemplate) {
    @Test
    fun verify() {
        val users = db.queryForList("SELECT id,name,email FROM users")
        val key = Keys.hmacShaKeyFor("local-test-key-for-mockmvc-only-123456".toByteArray())
        var count = 0
        for (user in users) {
            val id = user["id"].toString()
            val token = "Bearer " + Jwts.builder().subject(id).expiration(Date(System.currentTimeMillis()+60000))
                .signWith(key, Jwts.SIG.HS256).compact()
            fun read(path: String) = json.readTree(mvc.get(path) {
                header("Authorization", token)
            }.andExpect { status { isOk() } }.andReturn().response.contentAsByteArray)
            val profile = read("/auth/test-auth")
            check(profile["user_id"].asText() == id && profile["name"].asText() == user["name"] &&
                profile["email"].asText() == user["email"])
            val rows = db.queryForList("SELECT * FROM applications WHERE user_id=? ORDER BY id", id)
            val list = read("/applications")
            check(list.size() == rows.size)
            rows.forEachIndexed { index, row ->
                val item = read("/applications/${row["id"]}")
                check(item == list[index])
                for (field in listOf("id","company","job_title","location","job_url","source","job_description")) {
                    check(item[field].asText(null) == row[field]?.toString())
                }
                check(item["status"].asText().uppercase() == row["status"])
                for (field in listOf("date_applied","updated_at")) {
                    check(item[field].asText(null)?.let { java.time.LocalDateTime.parse(it) } == row[field])
                }
                count++
            }
        }
        check(count == db.queryForObject("SELECT COUNT(*) FROM applications", Int::class.java))
        println("Verified ${users.size} profiles and $count applications")
    }
}
