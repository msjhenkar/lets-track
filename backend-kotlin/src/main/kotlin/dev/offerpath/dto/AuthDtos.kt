package dev.offerpath.dto

import jakarta.validation.constraints.*

data class Registration(
    @field:Size(min = 1, max = 50) val name: String,
    @field:Email @field:NotBlank @field:Size(max = 100) val email: String,
    @field:Size(min = 8, max = 128) val password: String
)
data class Login(@field:Email @field:NotBlank val email: String, val password: String)
data class UserResponse(val id: Int, val name: String, val email: String)
