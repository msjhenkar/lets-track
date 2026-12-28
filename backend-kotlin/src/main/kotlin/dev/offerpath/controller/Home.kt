package dev.offerpath.controller

import org.springframework.web.bind.annotation.*

@RestController
class Home {
    @GetMapping("/")
    fun home() = mapOf("message" to "Welcome to the Job Application API!")
}
