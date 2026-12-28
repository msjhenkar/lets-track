package dev.offerpath.service

import dev.offerpath.dto.*
import dev.offerpath.entity.User
import dev.offerpath.exception.ApiError
import dev.offerpath.repository.UserRepository
import dev.offerpath.security.JwtService
import org.springframework.dao.DataIntegrityViolationException
import org.springframework.security.crypto.argon2.Argon2PasswordEncoder
import org.springframework.stereotype.Service

@Service
class AuthService(private val users: UserRepository, private val jwt: JwtService) {
    private val passwords = Argon2PasswordEncoder(16, 32, 4, 65536, 3)

    fun register(input: Registration): UserResponse {
        val user = User(input.name, input.email, passwords.encode(input.password))
        return try {
            users.saveAndFlush(user).response()
        } catch (e: DataIntegrityViolationException) {
            if (users.findByEmail(input.email) == null) throw e
            throw ApiError(400, "User with this email already exists.")
        }
    }

    fun login(input: Login): String {
        val user = users.findByEmail(input.email)
        if (user == null || !passwords.matches(input.password, user.hashedPassword))
            throw ApiError(401, "Invalid email or password")
        return jwt.issue(requireNotNull(user.id))
    }

    fun current(header: String?): UserResponse = users.findById(jwt.userId(header))
        .orElseThrow { ApiError(401, "Invalid or expired token") }.response()

    private fun User.response() = UserResponse(requireNotNull(id), name, email)
}
