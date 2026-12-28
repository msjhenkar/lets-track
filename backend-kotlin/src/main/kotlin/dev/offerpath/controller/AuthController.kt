package dev.offerpath.controller

import dev.offerpath.dto.*
import dev.offerpath.service.AuthService
import org.springframework.http.HttpStatus
import jakarta.servlet.http.HttpServletRequest
import jakarta.validation.Valid
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/auth")
class AuthController(private val auth: AuthService) {
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    fun register(@Valid @RequestBody input: Registration) = auth.register(input)

    @PostMapping("/login")
    fun login(@Valid @RequestBody input: Login) =
        mapOf("access_token" to auth.login(input), "token_type" to "bearer")

    @GetMapping("/test-auth")
    fun check(request: HttpServletRequest) = auth.current(request.getHeader("Authorization")).let {
        mapOf("message" to "Authentication successful", "user_id" to it.id,
            "name" to it.name, "email" to it.email)
    }
}
