package dev.offerpath.security

import dev.offerpath.exception.ApiError
import io.jsonwebtoken.*
import io.jsonwebtoken.security.Keys
import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Service
import java.util.Date

@Service
class JwtService(@Value("\${offerpath.secret}") secret: String) {
    private val key = Keys.hmacShaKeyFor(secret.toByteArray())
    private val parser = Jwts.parser().verifyWith(key).build()

    fun issue(id: Int): String = Jwts.builder().subject(id.toString())
        .expiration(Date(System.currentTimeMillis() + 1_800_000))
        .signWith(key, Jwts.SIG.HS256).compact()

    fun userId(header: String?): Int {
        val invalid = ApiError(401, "Invalid or expired token")
        if (header == null || !header.startsWith("Bearer ", ignoreCase = true)) throw invalid
        return try {
            val claims = parser.parseSignedClaims(header.substring(7).trim()).payload
            if (claims.expiration == null) throw invalid
            claims.subject?.toIntOrNull() ?: throw invalid
        } catch (_: JwtException) {
            throw invalid
        } catch (_: IllegalArgumentException) {
            throw invalid
        }
    }
}
